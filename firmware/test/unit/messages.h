/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_TEST_MESSAGES_H
#define GATEWAY_TEST_MESSAGES_H

#include "loconet.h"

LocoNetMessageRaw message_slot_read(const LocoNetMessageSlotData *data);

LocoNetMessageSlotData message_free_slot(uint8_t slot, uint16_t address);

LocoNetMessageSlotData message_used_slot(uint8_t slot, uint16_t address, uint16_t throttle_id);

LocoNetMessageRaw message_long_ack(uint8_t opcode, uint8_t response);

LocoNetMessageRaw message_switch_request(uint16_t address, LocoNetSwitchDirection direction);

LocoNetMessageRaw message_power_on(void);

#endif
