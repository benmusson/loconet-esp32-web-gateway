/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "throttle_send.h"

#include "dcc.h"
#include "loco_functions.h"

static LocoNetMessageRaw *throttle_outbox_next(ThrottleOutbox *const outbox) {
    if (outbox->count == THROTTLE_OUTBOX_SIZE) return NULL;
    return &outbox->messages[outbox->count++];
}

void throttle_send_loco_address(const uint16_t address, ThrottleOutbox *const outbox) {
    const LocoNetMessageLocoAddress request = {.address = address};
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) loconet_message_loco_address_encode(&request, message);
}

void throttle_send_speed(const Throttle *const throttle, const uint8_t speed, ThrottleOutbox *const outbox) {
    const LocoNetMessageLocoSpeed request = {.slot = throttle->slot.slot, .speed = speed};
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) loconet_message_loco_speed_encode(&request, message);
}

static uint8_t throttle_loconet_speed(const Throttle *const throttle) {
    if (throttle->emergency_stop) return LOCONET_SPEED_EMERGENCY_STOP;
    return throttle->speed == 0 ? LOCONET_SPEED_STOP : (uint8_t)(throttle->speed + 1);
}

void throttle_send_current_speed(const Throttle *const throttle, ThrottleOutbox *const outbox) {
    throttle_send_speed(throttle, throttle_loconet_speed(throttle), outbox);
}

void throttle_send_dirf(const Throttle *const throttle, ThrottleOutbox *const outbox) {
    const LocoNetMessageLocoDirf request = {
        .slot = throttle->slot.slot,
        .direction = throttle->direction,
        .functions = throttle->functions & LOCO_FUNCTIONS_F0_F4,
    };
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) loconet_message_loco_dirf_encode(&request, message);
}

static void throttle_send_sound(const Throttle *const throttle, ThrottleOutbox *const outbox) {
    const LocoNetMessageLocoSound request = {
        .slot = throttle->slot.slot,
        .functions = throttle->functions & LOCO_FUNCTIONS_F5_F8,
    };
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) loconet_message_loco_sound_encode(&request, message);
}

static void throttle_send_dcc_group(
    const Throttle *const throttle,
    const DccFunctionGroup group,
    ThrottleOutbox *const outbox
) {
    LocoNetMessageImmediatePacket packet;
    if (!dcc_function_packet(throttle->address, group, throttle->functions, &packet)) return;
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) loconet_message_immediate_packet_encode(&packet, message);
}

void throttle_send_function_groups(
    const Throttle *const throttle,
    const uint32_t changed,
    ThrottleOutbox *const outbox
) {
    if (changed & LOCO_FUNCTIONS_F5_F8) throttle_send_sound(throttle, outbox);
    for (DccFunctionGroup group = DCC_FUNCTIONS_F9_F12; group <= DCC_FUNCTIONS_F21_F28; group++) {
        if (changed & dcc_function_group_mask(group)) throttle_send_dcc_group(throttle, group, outbox);
    }
}

void throttle_send_null_move(const Throttle *const throttle, ThrottleOutbox *const outbox) {
    const LocoNetMessageMoveSlots request = {.source = throttle->slot.slot, .destination = throttle->slot.slot};
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) loconet_message_move_slots_encode(&request, message);
}

void throttle_send_write_id(
    const ThrottleTable *const table,
    const Throttle *const throttle,
    ThrottleOutbox *const outbox
) {
    LocoNetMessageSlotData data = throttle->slot;
    data.status.activity = LOCONET_SLOT_ACTIVITY_IN_USE;
    data.throttle_id = table->throttle_id;
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) loconet_message_slot_data_write_encode(&data, message);
}

void throttle_send_common(const Throttle *const throttle, ThrottleOutbox *const outbox) {
    LocoNetMessageSlotStatus request = {.slot = throttle->slot.slot, .status = throttle->slot.status};
    request.status.activity = LOCONET_SLOT_ACTIVITY_COMMON;
    LocoNetMessageRaw *const message = throttle_outbox_next(outbox);
    if (message) loconet_message_slot_status_encode(&request, message);
}
