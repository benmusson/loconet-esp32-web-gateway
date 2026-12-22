/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef CONTROL_H
#define CONTROL_H

#include <stdint.h>

#include "layout.h"
#include "throttle.h"
#include "train.h"
#include "train_learn.h"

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

/** @brief Start the timetable. @p out receives the train as it is now. */
void control_start_train(Train *out);

void control_stop_train(Train *out);

/** @brief Park at the next station and turn the lights off. */
void control_finish_train(Train *out);

void control_drive_train(const TrainDriveRequest *request, Train *out);

/** @brief Start learning the track. @p out receives how learning stands now. */
void control_learn_train(TrainLearn *out);

/** @brief How learning the track stands. */
void control_train_learn(TrainLearn *out);

/**
 * @brief Save and apply a new train configuration.
 * @return CONTROL_BAD_REQUEST when train_config_valid() refuses it, CONTROL_INTERNAL when it can't be saved.
 */
ControlResult control_configure_train(const TrainConfig *config);

#endif
