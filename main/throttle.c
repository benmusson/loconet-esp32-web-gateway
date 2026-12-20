/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "throttle.h"

#include <stddef.h>

#include "dcc.h"

#define THROTTLE_F0_F4                                                                                                 \
    (LOCONET_FUNCTION(0) | LOCONET_FUNCTION(1) | LOCONET_FUNCTION(2) | LOCONET_FUNCTION(3) | LOCONET_FUNCTION(4))
#define THROTTLE_F5_F8 (LOCONET_FUNCTION(5) | LOCONET_FUNCTION(6) | LOCONET_FUNCTION(7) | LOCONET_FUNCTION(8))
#define THROTTLE_F0_F8 (THROTTLE_F0_F4 | THROTTLE_F5_F8)
#define THROTTLE_LACK_REJECTED 0

typedef bool (*ThrottleMessageHandler)(
    const ThrottleTable *table,
    Throttle *throttle,
    const LocoNetMessageRaw *message,
    int64_t now_ms,
    ThrottleOutbox *outbox
);

typedef struct ThrottleRoute {
    uint8_t opcode;
    ThrottleMessageHandler handler;
} ThrottleRoute;

void throttle_table_init(ThrottleTable *const table, const uint16_t throttle_id) {
    *table = (ThrottleTable){.throttle_id = throttle_id};
}

Throttle *throttle_find(ThrottleTable *const table, const uint16_t address) {
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        Throttle *const throttle = &table->throttles[i];
        if (throttle->active && throttle->address == address) {
            return throttle;
        }
    }
    return NULL;
}

static Throttle *throttle_free_entry(ThrottleTable *const table) {
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        if (!table->throttles[i].active) {
            return &table->throttles[i];
        }
    }
    return NULL;
}

static LocoNetMessageRaw *throttle_outbox_next(ThrottleOutbox *const outbox) {
    if (outbox->count == THROTTLE_OUTBOX_SIZE) {
        return NULL;
    }
    return &outbox->messages[outbox->count++];
}

static void throttle_send_loco_address(const uint16_t address, ThrottleOutbox *const outbox) {
    const LocoNetMessageLocoAddress request = {.address = address};
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) {
        loconet_message_loco_address_encode(&request, message);
    }
}

static void throttle_send_speed(const Throttle *const throttle, const uint8_t speed, ThrottleOutbox *const outbox) {
    const LocoNetMessageLocoSpeed request = {.slot = throttle->slot.slot, .speed = speed};
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) {
        loconet_message_loco_speed_encode(&request, message);
    }
}

static void throttle_send_dirf(const Throttle *const throttle, ThrottleOutbox *const outbox) {
    const LocoNetMessageLocoDirf request = {
        .slot = throttle->slot.slot,
        .direction = throttle->direction,
        .functions = throttle->functions & THROTTLE_F0_F4,
    };
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) {
        loconet_message_loco_dirf_encode(&request, message);
    }
}

static void throttle_send_sound(const Throttle *const throttle, ThrottleOutbox *const outbox) {
    const LocoNetMessageLocoSound request = {
        .slot = throttle->slot.slot,
        .functions = throttle->functions & THROTTLE_F5_F8,
    };
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) {
        loconet_message_loco_sound_encode(&request, message);
    }
}

static void throttle_send_function_group(
    const Throttle *const throttle,
    const DccFunctionGroup group,
    ThrottleOutbox *const outbox
) {
    LocoNetMessageImmediatePacket packet;
    if (!dcc_function_packet(throttle->address, group, throttle->functions, &packet)) {
        return;
    }
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) {
        loconet_message_immediate_packet_encode(&packet, message);
    }
}

static void throttle_send_null_move(const Throttle *const throttle, ThrottleOutbox *const outbox) {
    const LocoNetMessageMoveSlots request = {.source = throttle->slot.slot, .destination = throttle->slot.slot};
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) {
        loconet_message_move_slots_encode(&request, message);
    }
}

static LocoNetSlotStatus throttle_status_with_activity(
    const LocoNetSlotStatus *const status,
    const LocoNetSlotActivity activity
) {
    const LocoNetSlotStatus changed = {
        .activity = activity,
        .consist = status->consist,
        .speed_steps = status->speed_steps,
        .advanced_consisting = status->advanced_consisting,
    };
    return changed;
}

static void throttle_send_write_id(
    const ThrottleTable *const table,
    const Throttle *const throttle,
    ThrottleOutbox *const outbox
) {
    const LocoNetMessageSlotData *const slot = &throttle->slot;
    const LocoNetMessageSlotData data = {
        .slot = slot->slot,
        .status = throttle_status_with_activity(&slot->status, LOCONET_SLOT_ACTIVITY_IN_USE),
        .address = slot->address,
        .speed = slot->speed,
        .direction = slot->direction,
        .functions = slot->functions,
        .track = slot->track,
        .status2 = slot->status2,
        .throttle_id = table->throttle_id,
    };
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) {
        loconet_message_slot_data_write_encode(&data, message);
    }
}

static void throttle_send_common(const Throttle *const throttle, ThrottleOutbox *const outbox) {
    const LocoNetMessageSlotStatus request = {
        .slot = throttle->slot.slot,
        .status = throttle_status_with_activity(&throttle->slot.status, LOCONET_SLOT_ACTIVITY_COMMON),
    };
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) {
        loconet_message_slot_status_encode(&request, message);
    }
}

static uint8_t throttle_loconet_speed(const Throttle *const throttle) {
    if (throttle->emergency_stop) {
        return LOCONET_SPEED_EMERGENCY_STOP;
    }
    return throttle->speed == 0 ? LOCONET_SPEED_STOP : (uint8_t)(throttle->speed + 1);
}

static void throttle_adopt_speed(Throttle *const throttle, const uint8_t speed) {
    throttle->emergency_stop = speed == LOCONET_SPEED_EMERGENCY_STOP;
    throttle->speed = speed <= LOCONET_SPEED_EMERGENCY_STOP ? 0 : (uint8_t)(speed - 1);
}

static void throttle_adopt_slot(Throttle *const throttle, const LocoNetMessageSlotData *const data) {
    throttle->slot = *data;
    throttle_adopt_speed(throttle, data->speed);
    throttle->direction = data->direction;
    throttle->functions = (throttle->functions & ~THROTTLE_F0_F8) | (data->functions & THROTTLE_F0_F8);
}

static bool throttle_fail(Throttle *const throttle, const ThrottleError error) {
    throttle->state = THROTTLE_FAILED;
    throttle->error = error;
    throttle->step = THROTTLE_STEP_NONE;
    return true;
}

static bool throttle_lose(Throttle *const throttle) {
    throttle->state = THROTTLE_LOST;
    throttle->step = THROTTLE_STEP_NONE;
    return true;
}

static void throttle_start(
    Throttle *const throttle,
    const uint16_t address,
    const bool steal,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    *throttle = (Throttle){
        .active = true,
        .address = address,
        .steal = steal,
        .state = THROTTLE_REQUESTING,
        .error = THROTTLE_ERROR_NONE,
        .step = THROTTLE_STEP_FIND_SLOT,
        .direction = LOCONET_DIRECTION_FORWARD,
        .slot = {.status = {.speed_steps = LOCONET_SPEED_STEPS_128}},
        .deadline_ms = now_ms + THROTTLE_STEP_TIMEOUT_MS,
    };
    throttle_send_loco_address(address, outbox);
}

static bool throttle_acquiring(const Throttle *const throttle) {
    return throttle->state == THROTTLE_REQUESTING || throttle->state == THROTTLE_CLAIMING;
}

ThrottleAcquireResult throttle_acquire(
    ThrottleTable *const table,
    const uint16_t address,
    const bool steal,
    const int64_t now_ms,
    ThrottleOutbox *const outbox,
    Throttle **const out
) {
    Throttle *const existing = throttle_find(table, address);
    if (existing && (throttle_acquiring(existing) || existing->state == THROTTLE_IN_USE)) {
        *out = existing;
        return THROTTLE_ACQUIRE_HELD;
    }
    Throttle *const throttle = existing ? existing : throttle_free_entry(table);
    if (!throttle) {
        return THROTTLE_ACQUIRE_FULL;
    }
    throttle_start(throttle, address, steal, now_ms, outbox);
    *out = throttle;
    return THROTTLE_ACQUIRE_STARTED;
}

static bool throttle_needs_dcc(const ThrottleDrive *const drive) {
    return (drive->function_mask & ~THROTTLE_F0_F8) != 0;
}

static void throttle_send_changed_groups(
    const Throttle *const throttle,
    const uint32_t changed,
    ThrottleOutbox *const outbox
) {
    if (changed & THROTTLE_F5_F8) {
        throttle_send_sound(throttle, outbox);
    }
    for (DccFunctionGroup group = DCC_FUNCTIONS_F9_F12; group <= DCC_FUNCTIONS_F21_F28; group++) {
        if (changed & dcc_function_group_mask(group)) {
            throttle_send_function_group(throttle, group, outbox);
        }
    }
}

ThrottleDriveResult throttle_drive(
    Throttle *const throttle,
    const ThrottleDrive *const drive,
    ThrottleOutbox *const outbox
) {
    if (throttle->state != THROTTLE_IN_USE) {
        return THROTTLE_DRIVE_NOT_IN_USE;
    }
    if (throttle->address == 0 && throttle_needs_dcc(drive)) {
        return THROTTLE_DRIVE_NO_DCC_ADDRESS;
    }
    const uint32_t functions =
        (throttle->functions & ~drive->function_mask) | (drive->functions & drive->function_mask);
    const uint32_t changed = functions ^ throttle->functions;
    const bool direction_changed = drive->set_direction && drive->direction != throttle->direction;
    throttle->functions = functions;
    if (drive->set_direction) {
        throttle->direction = drive->direction;
    }
    if (direction_changed || (changed & THROTTLE_F0_F4)) {
        throttle_send_dirf(throttle, outbox);
    }
    if (drive->emergency_stop) {
        throttle->emergency_stop = true;
        throttle->speed = 0;
    } else if (drive->set_speed) {
        throttle->emergency_stop = false;
        throttle->speed = drive->speed;
    }
    if (drive->emergency_stop || drive->set_speed) {
        throttle_send_speed(throttle, throttle_loconet_speed(throttle), outbox);
    }
    throttle_send_changed_groups(throttle, changed, outbox);
    return THROTTLE_DRIVE_SENT;
}

static bool throttle_holds_slot(const Throttle *const throttle) {
    return throttle->state == THROTTLE_IN_USE
        || (throttle->state == THROTTLE_CLAIMING && throttle->step == THROTTLE_STEP_WRITE_ID);
}

void throttle_release(Throttle *const throttle, ThrottleOutbox *const outbox) {
    if (throttle_holds_slot(throttle)) {
        throttle_send_speed(throttle, LOCONET_SPEED_STOP, outbox);
        throttle_send_common(throttle, outbox);
    }
    throttle->active = false;
    throttle->state = THROTTLE_RELEASED;
    throttle->step = THROTTLE_STEP_NONE;
}

static bool throttle_has_slot(const Throttle *const throttle, const uint8_t slot) {
    return throttle->slot.slot != 0 && throttle->slot.slot == slot;
}

static bool throttle_found_slot(
    const ThrottleTable *const table,
    Throttle *const throttle,
    const LocoNetMessageSlotData *const data,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    throttle->slot = *data;
    const bool in_use = data->status.activity == LOCONET_SLOT_ACTIVITY_IN_USE;
    const bool ours = data->throttle_id == table->throttle_id;
    if (in_use && !ours && !throttle->steal) {
        return throttle_fail(throttle, THROTTLE_ERROR_IN_USE);
    }
    throttle->state = THROTTLE_CLAIMING;
    throttle->deadline_ms = now_ms + THROTTLE_STEP_TIMEOUT_MS;
    if (in_use) {
        throttle->step = THROTTLE_STEP_WRITE_ID;
        throttle_send_write_id(table, throttle, outbox);
    } else {
        throttle->step = THROTTLE_STEP_MARK_IN_USE;
        throttle_send_null_move(throttle, outbox);
    }
    return true;
}

static bool throttle_marked_in_use(
    const ThrottleTable *const table,
    Throttle *const throttle,
    const LocoNetMessageSlotData *const data,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    if (data->status.activity != LOCONET_SLOT_ACTIVITY_IN_USE) {
        return false;
    }
    throttle->slot = *data;
    throttle->step = THROTTLE_STEP_WRITE_ID;
    throttle->deadline_ms = now_ms + THROTTLE_STEP_TIMEOUT_MS;
    throttle_send_write_id(table, throttle, outbox);
    return true;
}

static bool throttle_slot_still_ours(
    const ThrottleTable *const table,
    const Throttle *const throttle,
    const LocoNetMessageSlotData *const data
) {
    return data->address == throttle->address
        && data->status.activity == LOCONET_SLOT_ACTIVITY_IN_USE
        && data->throttle_id == table->throttle_id;
}

static bool throttle_slot_read(
    const ThrottleTable *const table,
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    LocoNetMessageSlotData data;
    if (!loconet_message_slot_data_read_decode(message, &data)) {
        return false;
    }
    if (throttle->step == THROTTLE_STEP_FIND_SLOT && data.address == throttle->address) {
        return throttle_found_slot(table, throttle, &data, now_ms, outbox);
    }
    if (!throttle_has_slot(throttle, data.slot)) {
        return false;
    }
    if (throttle->step == THROTTLE_STEP_MARK_IN_USE) {
        return throttle_marked_in_use(table, throttle, &data, now_ms, outbox);
    }
    if (throttle->state != THROTTLE_IN_USE) {
        return false;
    }
    if (!throttle_slot_still_ours(table, throttle, &data)) {
        return throttle_lose(throttle);
    }
    throttle_adopt_slot(throttle, &data);
    return true;
}

static bool throttle_long_ack(
    const ThrottleTable *const table,
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    (void)table;
    (void)now_ms;
    (void)outbox;
    LocoNetMessageLongAck ack;
    if (!loconet_message_long_ack_decode(message, &ack) || ack.response != THROTTLE_LACK_REJECTED) {
        return false;
    }
    if (ack.opcode == LOCONET_OPC_LOCO_ADR && throttle->step == THROTTLE_STEP_FIND_SLOT) {
        return throttle_fail(throttle, THROTTLE_ERROR_NO_FREE_SLOT);
    }
    if (ack.opcode == LOCONET_OPC_MOVE_SLOTS && throttle->step == THROTTLE_STEP_MARK_IN_USE) {
        return throttle_fail(throttle, THROTTLE_ERROR_REFUSED);
    }
    return false;
}

static bool throttle_in_use_on(const Throttle *const throttle, const uint8_t slot) {
    return throttle->state == THROTTLE_IN_USE && throttle_has_slot(throttle, slot);
}

static bool throttle_loco_speed(
    const ThrottleTable *const table,
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    (void)table;
    (void)now_ms;
    (void)outbox;
    LocoNetMessageLocoSpeed speed;
    if (!loconet_message_loco_speed_decode(message, &speed) || !throttle_in_use_on(throttle, speed.slot)) {
        return false;
    }
    throttle_adopt_speed(throttle, speed.speed);
    return true;
}

static bool throttle_loco_dirf(
    const ThrottleTable *const table,
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    (void)table;
    (void)now_ms;
    (void)outbox;
    LocoNetMessageLocoDirf dirf;
    if (!loconet_message_loco_dirf_decode(message, &dirf) || !throttle_in_use_on(throttle, dirf.slot)) {
        return false;
    }
    throttle->direction = dirf.direction;
    throttle->functions = (throttle->functions & ~THROTTLE_F0_F4) | (dirf.functions & THROTTLE_F0_F4);
    return true;
}

static bool throttle_loco_sound(
    const ThrottleTable *const table,
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    (void)table;
    (void)now_ms;
    (void)outbox;
    LocoNetMessageLocoSound sound;
    if (!loconet_message_loco_sound_decode(message, &sound) || !throttle_in_use_on(throttle, sound.slot)) {
        return false;
    }
    throttle->functions = (throttle->functions & ~THROTTLE_F5_F8) | (sound.functions & THROTTLE_F5_F8);
    return true;
}

static bool throttle_slot_status(
    const ThrottleTable *const table,
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    (void)table;
    (void)now_ms;
    (void)outbox;
    LocoNetMessageSlotStatus status;
    if (!loconet_message_slot_status_decode(message, &status) || !throttle_in_use_on(throttle, status.slot)) {
        return false;
    }
    if (status.status.activity == LOCONET_SLOT_ACTIVITY_IN_USE) {
        return false;
    }
    return throttle_lose(throttle);
}

static const ThrottleRoute throttle_routes[] = {
    {LOCONET_OPC_SL_RD_DATA, throttle_slot_read},
    {LOCONET_OPC_LONG_ACK, throttle_long_ack},
    {LOCONET_OPC_LOCO_SPD, throttle_loco_speed},
    {LOCONET_OPC_LOCO_DIRF, throttle_loco_dirf},
    {LOCONET_OPC_LOCO_SND, throttle_loco_sound},
    {LOCONET_OPC_SLOT_STAT1, throttle_slot_status},
};

static ThrottleMessageHandler throttle_handler(const uint8_t opcode) {
    for (size_t i = 0; i < sizeof(throttle_routes) / sizeof(throttle_routes[0]); i++) {
        if (throttle_routes[i].opcode == opcode) {
            return throttle_routes[i].handler;
        }
    }
    return NULL;
}

ThrottleChanges throttle_table_message(
    ThrottleTable *const table,
    const LocoNetMessageRaw *const message,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    const ThrottleMessageHandler handler = throttle_handler(loconet_message_raw_opcode(message));
    ThrottleChanges changes = 0;
    if (!handler) {
        return changes;
    }
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        Throttle *const throttle = &table->throttles[i];
        if (throttle->active && handler(table, throttle, message, now_ms, outbox)) {
            changes |= (ThrottleChanges)(1u << i);
        }
    }
    return changes;
}

static bool throttle_sent_loco_address(
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const LocoNetTransmitResult result
) {
    LocoNetMessageLocoAddress request;
    if (!loconet_message_loco_address_decode(message, &request)) {
        return false;
    }
    if (throttle->step != THROTTLE_STEP_FIND_SLOT || request.address != throttle->address) {
        return false;
    }
    return result != LOCONET_TRANSMIT_OK && throttle_fail(throttle, THROTTLE_ERROR_SEND_FAILED);
}

static bool throttle_sent_move(
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const LocoNetTransmitResult result
) {
    LocoNetMessageMoveSlots move;
    if (!loconet_message_move_slots_decode(message, &move)) {
        return false;
    }
    if (throttle->step != THROTTLE_STEP_MARK_IN_USE || !throttle_has_slot(throttle, move.source)) {
        return false;
    }
    return result != LOCONET_TRANSMIT_OK && throttle_fail(throttle, THROTTLE_ERROR_SEND_FAILED);
}

static bool throttle_sent_write(
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const LocoNetTransmitResult result,
    const int64_t now_ms
) {
    LocoNetMessageSlotData data;
    if (!loconet_message_slot_data_write_decode(message, &data)) {
        return false;
    }
    if (throttle->step != THROTTLE_STEP_WRITE_ID || !throttle_has_slot(throttle, data.slot)) {
        return false;
    }
    if (result != LOCONET_TRANSMIT_OK) {
        return throttle_fail(throttle, THROTTLE_ERROR_SEND_FAILED);
    }
    throttle_adopt_slot(throttle, &data);
    throttle->state = THROTTLE_IN_USE;
    throttle->step = THROTTLE_STEP_NONE;
    throttle->deadline_ms = now_ms + THROTTLE_KEEPALIVE_MS;
    return true;
}

ThrottleChanges throttle_table_transmitted(
    ThrottleTable *const table,
    const LocoNetMessageRaw *const message,
    const LocoNetTransmitResult result,
    const int64_t now_ms
) {
    ThrottleChanges changes = 0;
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        Throttle *const throttle = &table->throttles[i];
        if (!throttle->active) {
            continue;
        }
        const bool changed = throttle_sent_loco_address(throttle, message, result)
                          || throttle_sent_move(throttle, message, result)
                          || throttle_sent_write(throttle, message, result, now_ms);
        if (changed) {
            changes |= (ThrottleChanges)(1u << i);
        }
    }
    return changes;
}

static bool throttle_tick(Throttle *const throttle, const int64_t now_ms, ThrottleOutbox *const outbox) {
    if (now_ms < throttle->deadline_ms) {
        return false;
    }
    if (throttle_acquiring(throttle)) {
        return throttle_fail(throttle, THROTTLE_ERROR_TIMEOUT);
    }
    if (throttle->state != THROTTLE_IN_USE) {
        return false;
    }
    throttle_send_speed(throttle, throttle_loconet_speed(throttle), outbox);
    throttle->deadline_ms = now_ms + THROTTLE_KEEPALIVE_MS;
    return false;
}

ThrottleChanges throttle_table_tick(ThrottleTable *const table, const int64_t now_ms, ThrottleOutbox *const outbox) {
    ThrottleChanges changes = 0;
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        Throttle *const throttle = &table->throttles[i];
        if (throttle->active && throttle_tick(throttle, now_ms, outbox)) {
            changes |= (ThrottleChanges)(1u << i);
        }
    }
    return changes;
}
