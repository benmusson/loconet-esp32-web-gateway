/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef THROTTLE_SEND_H
#define THROTTLE_SEND_H

#include "throttle.h"

/** @brief OPC_LOCO_ADR: ask the command station for the loco's slot. */
void throttle_send_loco_address(uint16_t address, ThrottleOutbox *outbox);

/** @brief OPC_LOCO_SPD with @p speed in LocoNet's encoding. */
void throttle_send_speed(const Throttle *throttle, uint8_t speed, ThrottleOutbox *outbox);

/** @brief OPC_LOCO_SPD with the throttle's own speed or emergency stop. */
void throttle_send_current_speed(const Throttle *throttle, ThrottleOutbox *outbox);

/** @brief OPC_LOCO_DIRF: the direction and F0 to F4. */
void throttle_send_dirf(const Throttle *throttle, ThrottleOutbox *outbox);

/** @brief The message of each function group above F4 that has a bit in @p changed. */
void throttle_send_function_groups(const Throttle *throttle, uint32_t changed, ThrottleOutbox *outbox);

/** @brief OPC_MOVE_SLOTS from the slot to itself, which marks it in use. */
void throttle_send_null_move(const Throttle *throttle, ThrottleOutbox *outbox);

/** @brief OPC_WR_SL_DATA of the slot as read, in use and with the gateway's throttle ID. */
void throttle_send_write_id(const ThrottleTable *table, const Throttle *throttle, ThrottleOutbox *outbox);

/** @brief OPC_SLOT_STAT1 handing the slot back as common. */
void throttle_send_common(const Throttle *throttle, ThrottleOutbox *outbox);

#endif
