/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef CONTROL_H
#define CONTROL_H

#include <stdint.h>

#include "layout.h"
#include "throttle.h"

/** @brief The outcome of an operation. Shared by every front end: HTTP today, Modbus later. */
typedef enum ControlResult {
    CONTROL_OK = 0,
    CONTROL_UNCHANGED,
    CONTROL_BAD_REQUEST,
    CONTROL_NOT_FOUND,
    CONTROL_CONFLICT,
    CONTROL_QUEUE_FULL,
    CONTROL_THROTTLES_FULL,
    CONTROL_INTERNAL,
} ControlResult;

/** @brief Send OPC_GPON, OPC_GPOFF or OPC_IDLE. @p out receives the power state as last seen. */
ControlResult control_set_power(LayoutPowerState state, LayoutPower *out);

/** @brief Send OPC_SW_REQ with the output on, and the same request with it off GATEWAY_SWITCH_PULSE_MS later. */
ControlResult control_set_switch(uint16_t address, LocoNetSwitchDirection direction);

/** @brief Start requesting every loco slot. CONTROL_CONFLICT while a scan is running. */
ControlResult control_scan_slots(uint8_t *count);

/** @brief CONTROL_OK when acquiring started, CONTROL_UNCHANGED when the loco is already held. */
ControlResult control_acquire_throttle(uint16_t address, bool steal, Throttle *out);

ControlResult control_drive_throttle(uint16_t address, const ThrottleDrive *drive, Throttle *out);

ControlResult control_release_throttle(uint16_t address);

#endif
