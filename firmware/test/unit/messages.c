/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "messages.h"

LocoNetMessageRaw message_slot_read(const LocoNetMessageSlotData *const data) {
    LocoNetMessageRaw message;
    loconet_message_slot_data_read_encode(data, &message);
    return message;
}

LocoNetMessageSlotData message_free_slot(const uint8_t slot, const uint16_t address) {
    const LocoNetMessageSlotData data = {
        .slot = slot,
        .status = {.activity = LOCONET_SLOT_ACTIVITY_COMMON, .speed_steps = LOCONET_SPEED_STEPS_128},
        .address = address,
        .direction = LOCONET_DIRECTION_FORWARD,
        .track = {.power = true, .running = true},
    };
    return data;
}

LocoNetMessageSlotData message_used_slot(const uint8_t slot, const uint16_t address, const uint16_t throttle_id) {
    const LocoNetSlotStatus in_use = {.activity = LOCONET_SLOT_ACTIVITY_IN_USE, .speed_steps = LOCONET_SPEED_STEPS_128};
    const LocoNetTrackStatus running = {.power = true, .running = true};
    const LocoNetMessageSlotData data = {
        .slot = slot,
        .status = in_use,
        .address = address,
        .direction = LOCONET_DIRECTION_FORWARD,
        .track = running,
        .throttle_id = throttle_id,
    };
    return data;
}

LocoNetMessageRaw message_long_ack(const uint8_t opcode, const uint8_t response) {
    const LocoNetMessageLongAck ack = {.opcode = opcode, .response = response};
    LocoNetMessageRaw message;
    loconet_message_long_ack_encode(&ack, &message);
    return message;
}

LocoNetMessageRaw message_switch_request(const uint16_t address, const LocoNetSwitchDirection direction) {
    const LocoNetMessageSwitchRequest request = {
        .address = address,
        .direction = direction,
        .output = LOCONET_SWITCH_OUTPUT_ON,
    };
    LocoNetMessageRaw message;
    loconet_message_switch_request_encode(&request, &message);
    return message;
}

LocoNetMessageRaw message_power_on(void) {
    LocoNetMessageRaw message;
    loconet_message_power_on_encode(&message);
    return message;
}
