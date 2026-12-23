/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "layout.h"

#include <stddef.h>
#include <string.h>

#include "array_count.h"
#include "loco_functions.h"

typedef LayoutChange (*LayoutHandler)(Layout *layout, const LocoNetMessageRaw *message, int64_t now_ms);

typedef struct LayoutRoute {
    uint8_t opcode;
    LayoutHandler handler;
} LayoutRoute;

static const LayoutChange layout_unchanged = {.kind = LAYOUT_CHANGE_NONE};

void layout_init(Layout *const layout) {
    *layout = (Layout){.power = {.state = LAYOUT_POWER_UNKNOWN, .updated_ms = LAYOUT_NEVER}};
}

static LayoutChange layout_power_changed(Layout *const layout, const LayoutPowerState state, const int64_t now_ms) {
    layout->power = (LayoutPower){.state = state, .updated_ms = now_ms};
    return (LayoutChange){.kind = LAYOUT_CHANGE_POWER, .power = &layout->power};
}

static LayoutPowerState layout_power_requested(const uint8_t opcode) {
    switch (opcode) {
    case LOCONET_OPC_GPON:
        return LAYOUT_POWER_ON;
    case LOCONET_OPC_GPOFF:
        return LAYOUT_POWER_OFF;
    default:
        return LAYOUT_POWER_EMERGENCY_STOP;
    }
}

static LayoutChange layout_power_request(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    return layout_power_changed(layout, layout_power_requested(loconet_message_raw_opcode(message)), now_ms);
}

static bool layout_insert(
    void *const items,
    uint16_t *const count,
    const size_t capacity,
    const size_t position,
    const size_t size
) {
    if (*count == capacity) return false;
    uint8_t *const at = (uint8_t *)items + position * size;
    memmove(at + size, at, (*count - position) * size);
    (*count)++;
    return true;
}

static size_t layout_switch_position(const Layout *const layout, const uint16_t address) {
    size_t position = 0;
    while (position < layout->switch_count && layout->switches[position].address < address) position++;
    return position;
}

static LayoutChange layout_switch_set(
    Layout *const layout,
    const uint16_t address,
    const LocoNetSwitchDirection direction,
    const int64_t now_ms
) {
    const size_t position = layout_switch_position(layout, address);
    LayoutSwitch *const existing = &layout->switches[position];
    const bool found = position < layout->switch_count && existing->address == address;
    const bool room =
        found
        || layout_insert(layout->switches, &layout->switch_count, LAYOUT_SWITCH_CAPACITY, position, sizeof(*existing));
    if (!room) return layout_unchanged;
    *existing = (LayoutSwitch){.address = address, .direction = direction, .updated_ms = now_ms};
    return (LayoutChange){.kind = LAYOUT_CHANGE_SWITCH, .switch_ = existing};
}

static LayoutChange layout_switch_request(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageSwitchRequest request;
    const bool decoded = loconet_message_switch_request_decode(message, &request)
                      || loconet_message_switch_ack_decode(message, &request);
    if (!decoded) return layout_unchanged;
    return layout_switch_set(layout, request.address, request.direction, now_ms);
}

static LayoutChange layout_switch_report(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageSwitchOutputReport report;
    if (!loconet_message_switch_output_report_decode(message, &report)) return layout_unchanged;
    if (report.closed == report.thrown) return layout_unchanged;
    const LocoNetSwitchDirection direction =
        report.closed == LOCONET_SWITCH_OUTPUT_ON ? LOCONET_SWITCH_DIRECTION_CLOSED : LOCONET_SWITCH_DIRECTION_THROWN;
    return layout_switch_set(layout, report.address, direction, now_ms);
}

static bool layout_sensor_before(
    const LayoutSensor *const sensor,
    const uint16_t address,
    const LocoNetInputSource source
) {
    return sensor->address < address || (sensor->address == address && sensor->source < source);
}

static LayoutChange layout_input_report(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageInputReport report;
    if (!loconet_message_input_report_decode(message, &report)) return layout_unchanged;
    size_t position = 0;
    while (position < layout->sensor_count
           && layout_sensor_before(&layout->sensors[position], report.address, report.source)) {
        position++;
    }
    LayoutSensor *const existing = &layout->sensors[position];
    const bool found =
        position < layout->sensor_count && existing->address == report.address && existing->source == report.source;
    const bool room =
        found
        || layout_insert(layout->sensors, &layout->sensor_count, LAYOUT_SENSOR_CAPACITY, position, sizeof(*existing));
    if (!room) return layout_unchanged;
    *existing = (LayoutSensor){
        .address = report.address,
        .source = report.source,
        .state = report.state,
        .updated_ms = now_ms,
    };
    return (LayoutChange){.kind = LAYOUT_CHANGE_SENSOR, .sensor = existing};
}

static bool layout_loco_slot(const uint8_t slot) {
    return slot >= LAYOUT_SLOT_FIRST && slot <= LAYOUT_SLOT_LAST;
}

static LayoutChange layout_slot_changed(LayoutSlot *const slot, const int64_t now_ms) {
    slot->updated_ms = now_ms;
    return (LayoutChange){.kind = LAYOUT_CHANGE_SLOT, .slot = slot};
}

static LayoutSlot *layout_known_slot(Layout *const layout, const uint8_t slot) {
    return layout_slot(layout, slot) ? &layout->slots[slot] : NULL;
}

static LayoutPowerState layout_track_power(const LocoNetTrackStatus *const track) {
    if (!track->power) return LAYOUT_POWER_OFF;
    return track->running ? LAYOUT_POWER_ON : LAYOUT_POWER_EMERGENCY_STOP;
}

static LayoutChange layout_slot_data_store(
    Layout *const layout,
    const LocoNetMessageSlotData *const data,
    const int64_t now_ms
) {
    if (!layout_loco_slot(data->slot)) return layout_unchanged;
    LayoutSlot *const slot = &layout->slots[data->slot];
    const uint32_t f9_f12 = slot->data.functions & LOCO_FUNCTIONS_F9_F12;
    slot->data = *data;
    slot->data.functions |= f9_f12;
    slot->seen = true;
    return layout_slot_changed(slot, now_ms);
}

static LayoutChange layout_slot_read(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageSlotData data;
    if (!loconet_message_slot_data_read_decode(message, &data)) return layout_unchanged;
    const LayoutPowerState power = layout_track_power(&data.track);
    if (power != layout->power.state) layout->power = (LayoutPower){.state = power, .updated_ms = now_ms};
    return layout_slot_data_store(layout, &data, now_ms);
}

static LayoutChange layout_slot_write(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageSlotData data;
    if (!loconet_message_slot_data_write_decode(message, &data)) return layout_unchanged;
    return layout_slot_data_store(layout, &data, now_ms);
}

static LayoutChange layout_loco_speed(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageLocoSpeed speed;
    if (!loconet_message_loco_speed_decode(message, &speed)) return layout_unchanged;
    LayoutSlot *const slot = layout_known_slot(layout, speed.slot);
    if (!slot) return layout_unchanged;
    slot->data.speed = speed.speed;
    return layout_slot_changed(slot, now_ms);
}

static LayoutChange layout_loco_dirf(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageLocoDirf dirf;
    if (!loconet_message_loco_dirf_decode(message, &dirf)) return layout_unchanged;
    LayoutSlot *const slot = layout_known_slot(layout, dirf.slot);
    if (!slot) return layout_unchanged;
    slot->data.direction = dirf.direction;
    slot->data.functions = loco_functions_replace(slot->data.functions, LOCO_FUNCTIONS_F0_F4, dirf.functions);
    return layout_slot_changed(slot, now_ms);
}

static LayoutChange layout_loco_sound(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageLocoSound sound;
    if (!loconet_message_loco_sound_decode(message, &sound)) return layout_unchanged;
    LayoutSlot *const slot = layout_known_slot(layout, sound.slot);
    if (!slot) return layout_unchanged;
    slot->data.functions = loco_functions_replace(slot->data.functions, LOCO_FUNCTIONS_F5_F8, sound.functions);
    return layout_slot_changed(slot, now_ms);
}

static LayoutChange layout_loco_f912(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageLocoF912 f912;
    if (!loconet_message_loco_f912_decode(message, &f912)) return layout_unchanged;
    LayoutSlot *const slot = layout_known_slot(layout, f912.slot);
    if (!slot) return layout_unchanged;
    slot->data.functions = loco_functions_replace(slot->data.functions, LOCO_FUNCTIONS_F9_F12, f912.functions);
    slot->f9_f12_seen = true;
    return layout_slot_changed(slot, now_ms);
}

static LayoutChange layout_slot_status(
    Layout *const layout,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms
) {
    LocoNetMessageSlotStatus status;
    if (!loconet_message_slot_status_decode(message, &status)) return layout_unchanged;
    LayoutSlot *const slot = layout_known_slot(layout, status.slot);
    if (!slot) return layout_unchanged;
    slot->data.status = status.status;
    return layout_slot_changed(slot, now_ms);
}

static const LayoutRoute layout_routes[] = {
    {LOCONET_OPC_GPON, layout_power_request},
    {LOCONET_OPC_GPOFF, layout_power_request},
    {LOCONET_OPC_IDLE, layout_power_request},
    {LOCONET_OPC_SW_REQ, layout_switch_request},
    {LOCONET_OPC_SW_ACK, layout_switch_request},
    {LOCONET_OPC_SW_REP, layout_switch_report},
    {LOCONET_OPC_INPUT_REP, layout_input_report},
    {LOCONET_OPC_SL_RD_DATA, layout_slot_read},
    {LOCONET_OPC_WR_SL_DATA, layout_slot_write},
    {LOCONET_OPC_LOCO_SPD, layout_loco_speed},
    {LOCONET_OPC_LOCO_DIRF, layout_loco_dirf},
    {LOCONET_OPC_LOCO_SND, layout_loco_sound},
    {LOCONET_OPC_LOCO_F912, layout_loco_f912},
    {LOCONET_OPC_SLOT_STAT1, layout_slot_status},
};

static LayoutHandler layout_handler(const uint8_t opcode) {
    for (size_t i = 0; i < ARRAY_COUNT(layout_routes); i++) {
        if (layout_routes[i].opcode == opcode) return layout_routes[i].handler;
    }
    return NULL;
}

static void layout_changes_add(LayoutChanges *const changes, const LayoutChange change) {
    if (change.kind != LAYOUT_CHANGE_NONE) changes->items[changes->count++] = change;
}

LayoutChanges layout_apply(Layout *const layout, const LocoNetMessageRaw *const message, const int64_t now_ms) {
    LayoutChanges changes = {.count = 0};
    const LayoutHandler handler = layout_handler(loconet_message_raw_opcode(message));
    if (!handler) return changes;
    const LayoutPowerState power_before = layout->power.state;
    const LayoutChange change = handler(layout, message, now_ms);
    layout_changes_add(&changes, change);
    const bool power_changed_too = change.kind != LAYOUT_CHANGE_POWER && layout->power.state != power_before;
    if (power_changed_too) {
        layout_changes_add(&changes, (LayoutChange){.kind = LAYOUT_CHANGE_POWER, .power = &layout->power});
    }
    return changes;
}

const LayoutSlot *layout_slot(const Layout *const layout, const uint8_t slot) {
    if (!layout_loco_slot(slot) || !layout->slots[slot].seen) return NULL;
    return &layout->slots[slot];
}

const LayoutSwitch *layout_switch(const Layout *const layout, const uint16_t address) {
    const size_t position = layout_switch_position(layout, address);
    if (position == layout->switch_count || layout->switches[position].address != address) return NULL;
    return &layout->switches[position];
}
