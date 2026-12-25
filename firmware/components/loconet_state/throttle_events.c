/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stddef.h>

#include "array_count.h"
#include "loco_functions.h"
#include "throttle.h"
#include "throttle_send.h"

#define THROTTLE_LACK_REJECTED 0

/** @brief A message seen on the bus, and where the answers to it go. */
typedef struct ThrottleBusMessage {
    const ThrottleTable *table;
    const LocoNetMessageRaw *raw;
    int64_t now_ms;
    ThrottleOutbox *outbox;
} ThrottleBusMessage;

typedef bool (*ThrottleMessageHandler)(Throttle *throttle, const ThrottleBusMessage *message);

typedef struct ThrottleRoute {
    uint8_t opcode;
    ThrottleMessageHandler handler;
} ThrottleRoute;

static ThrottleChanges throttle_change(const size_t index) {
    return (ThrottleChanges)(1u << index);
}

static void throttle_adopt_speed(Throttle *const throttle, const uint8_t speed) {
    throttle->emergency_stop = speed == LOCONET_SPEED_EMERGENCY_STOP;
    throttle->speed = speed <= LOCONET_SPEED_EMERGENCY_STOP ? 0 : (uint8_t)(speed - 1);
}

static void throttle_adopt_slot(Throttle *const throttle, const LocoNetMessageSlotData *const data) {
    throttle->slot = *data;
    throttle_adopt_speed(throttle, data->speed);
    throttle->direction = data->direction;
    throttle->functions = loco_functions_replace(throttle->functions, LOCO_FUNCTIONS_F0_F8, data->functions);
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

static bool throttle_has_slot(const Throttle *const throttle, const uint8_t slot) {
    return throttle->slot.slot != 0 && throttle->slot.slot == slot;
}

static bool throttle_in_use_on(const Throttle *const throttle, const uint8_t slot) {
    return throttle->state == THROTTLE_IN_USE && throttle_has_slot(throttle, slot);
}

static bool throttle_found_slot(
    Throttle *const throttle,
    const LocoNetMessageSlotData *const data,
    const ThrottleBusMessage *const message
) {
    throttle->slot = *data;
    const bool in_use = data->status.activity == LOCONET_SLOT_ACTIVITY_IN_USE;
    const bool ours = data->throttle_id == message->table->throttle_id;
    if (in_use && !ours && !throttle->steal) return throttle_fail(throttle, THROTTLE_ERROR_IN_USE);
    throttle->state = THROTTLE_CLAIMING;
    throttle->deadline_ms = message->now_ms + THROTTLE_STEP_TIMEOUT_MS;
    if (in_use) {
        throttle->step = THROTTLE_STEP_WRITE_ID;
        throttle_send_write_id(message->table, throttle, message->outbox);
    } else {
        throttle->step = THROTTLE_STEP_MARK_IN_USE;
        throttle_send_null_move(throttle, message->outbox);
    }
    return true;
}

static bool throttle_marked_in_use(
    Throttle *const throttle,
    const LocoNetMessageSlotData *const data,
    const ThrottleBusMessage *const message
) {
    if (data->status.activity != LOCONET_SLOT_ACTIVITY_IN_USE) return false;
    throttle->slot = *data;
    throttle->step = THROTTLE_STEP_WRITE_ID;
    throttle->deadline_ms = message->now_ms + THROTTLE_STEP_TIMEOUT_MS;
    throttle_send_write_id(message->table, throttle, message->outbox);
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

static bool throttle_slot_read(Throttle *const throttle, const ThrottleBusMessage *const message) {
    LocoNetMessageSlotData data;
    if (!loconet_message_slot_data_read_decode(message->raw, &data)) return false;
    if (throttle->step == THROTTLE_STEP_FIND_SLOT && data.address == throttle->address) {
        return throttle_found_slot(throttle, &data, message);
    }
    if (!throttle_has_slot(throttle, data.slot)) return false;
    if (throttle->step == THROTTLE_STEP_MARK_IN_USE) return throttle_marked_in_use(throttle, &data, message);
    if (throttle->state != THROTTLE_IN_USE) return false;
    if (!throttle_slot_still_ours(message->table, throttle, &data)) return throttle_lose(throttle);
    throttle_adopt_slot(throttle, &data);
    return true;
}

static bool throttle_long_ack(Throttle *const throttle, const ThrottleBusMessage *const message) {
    LocoNetMessageLongAck ack;
    if (!loconet_message_long_ack_decode(message->raw, &ack) || ack.response != THROTTLE_LACK_REJECTED) return false;
    if (ack.opcode == LOCONET_OPC_LOCO_ADR && throttle->step == THROTTLE_STEP_FIND_SLOT) {
        return throttle_fail(throttle, THROTTLE_ERROR_NO_FREE_SLOT);
    }
    if (ack.opcode == LOCONET_OPC_MOVE_SLOTS && throttle->step == THROTTLE_STEP_MARK_IN_USE) {
        return throttle_fail(throttle, THROTTLE_ERROR_REFUSED);
    }
    return false;
}

static bool throttle_loco_speed(Throttle *const throttle, const ThrottleBusMessage *const message) {
    LocoNetMessageLocoSpeed speed;
    if (!loconet_message_loco_speed_decode(message->raw, &speed) || !throttle_in_use_on(throttle, speed.slot)) {
        return false;
    }
    throttle_adopt_speed(throttle, speed.speed);
    return true;
}

static bool throttle_loco_dirf(Throttle *const throttle, const ThrottleBusMessage *const message) {
    LocoNetMessageLocoDirf dirf;
    if (!loconet_message_loco_dirf_decode(message->raw, &dirf) || !throttle_in_use_on(throttle, dirf.slot)) {
        return false;
    }
    throttle->direction = dirf.direction;
    throttle->functions = loco_functions_replace(throttle->functions, LOCO_FUNCTIONS_F0_F4, dirf.functions);
    return true;
}

static bool throttle_loco_sound(Throttle *const throttle, const ThrottleBusMessage *const message) {
    LocoNetMessageLocoSound sound;
    if (!loconet_message_loco_sound_decode(message->raw, &sound) || !throttle_in_use_on(throttle, sound.slot)) {
        return false;
    }
    throttle->functions = loco_functions_replace(throttle->functions, LOCO_FUNCTIONS_F5_F8, sound.functions);
    return true;
}

static bool throttle_slot_status(Throttle *const throttle, const ThrottleBusMessage *const message) {
    LocoNetMessageSlotStatus status;
    if (!loconet_message_slot_status_decode(message->raw, &status) || !throttle_in_use_on(throttle, status.slot)) {
        return false;
    }
    if (status.status.activity == LOCONET_SLOT_ACTIVITY_IN_USE) return false;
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
    for (size_t i = 0; i < ARRAY_COUNT(throttle_routes); i++) {
        if (throttle_routes[i].opcode == opcode) return throttle_routes[i].handler;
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
    if (!handler) return changes;
    const ThrottleBusMessage bus = {.table = table, .raw = message, .now_ms = now_ms, .outbox = outbox};
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        Throttle *const throttle = &table->throttles[i];
        if (throttle->active && handler(throttle, &bus)) changes |= throttle_change(i);
    }
    return changes;
}

static bool throttle_sent_loco_address(
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const LocoNetTransmitResult result
) {
    LocoNetMessageLocoAddress request;
    if (!loconet_message_loco_address_decode(message, &request)) return false;
    if (throttle->step != THROTTLE_STEP_FIND_SLOT || request.address != throttle->address) return false;
    return result != LOCONET_TRANSMIT_OK && throttle_fail(throttle, THROTTLE_ERROR_SEND_FAILED);
}

static bool throttle_sent_move(
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const LocoNetTransmitResult result
) {
    LocoNetMessageMoveSlots move;
    if (!loconet_message_move_slots_decode(message, &move)) return false;
    if (throttle->step != THROTTLE_STEP_MARK_IN_USE || !throttle_has_slot(throttle, move.source)) return false;
    return result != LOCONET_TRANSMIT_OK && throttle_fail(throttle, THROTTLE_ERROR_SEND_FAILED);
}

static bool throttle_sent_write(
    Throttle *const throttle,
    const LocoNetMessageRaw *const message,
    const LocoNetTransmitResult result,
    const int64_t now_ms
) {
    LocoNetMessageSlotData data;
    if (!loconet_message_slot_data_write_decode(message, &data)) return false;
    if (throttle->step != THROTTLE_STEP_WRITE_ID || !throttle_has_slot(throttle, data.slot)) return false;
    if (result != LOCONET_TRANSMIT_OK) return throttle_fail(throttle, THROTTLE_ERROR_SEND_FAILED);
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
        if (!throttle->active) continue;
        const bool changed = throttle_sent_loco_address(throttle, message, result)
                          || throttle_sent_move(throttle, message, result)
                          || throttle_sent_write(throttle, message, result, now_ms);
        if (changed) changes |= throttle_change(i);
    }
    return changes;
}

static bool throttle_tick(Throttle *const throttle, const int64_t now_ms, ThrottleOutbox *const outbox) {
    if (now_ms < throttle->deadline_ms) return false;
    if (throttle_acquiring(throttle)) return throttle_fail(throttle, THROTTLE_ERROR_TIMEOUT);
    if (throttle->state != THROTTLE_IN_USE) return false;
    throttle_send_current_speed(throttle, outbox);
    throttle->deadline_ms = now_ms + THROTTLE_KEEPALIVE_MS;
    return false;
}

ThrottleChanges throttle_table_tick(ThrottleTable *const table, const int64_t now_ms, ThrottleOutbox *const outbox) {
    ThrottleChanges changes = 0;
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        Throttle *const throttle = &table->throttles[i];
        if (throttle->active && throttle_tick(throttle, now_ms, outbox)) changes |= throttle_change(i);
    }
    return changes;
}
