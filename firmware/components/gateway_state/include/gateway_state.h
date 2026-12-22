/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_STATE_H
#define GATEWAY_STATE_H

#include <stdint.h>

#include "layout.h"
#include "packets.h"
#include "throttle.h"
#include "train.h"
#include "train_learn.h"

#define GATEWAY_PULSE_CAPACITY 16
#define GATEWAY_SWITCH_PULSE_MS 200
#define GATEWAY_SCAN_INTERVAL_MS 50

/** @brief A switch request whose output still has to be turned off. */
typedef struct SwitchPulse {
    uint16_t address;
    LocoNetSwitchDirection direction;
    int64_t due_ms;
} SwitchPulse;

/** @brief A paced OPC_RQ_SL_DATA sweep over the loco slots. */
typedef struct SlotScan {
    uint8_t next;
    int64_t due_ms;
} SlotScan;

typedef struct GatewayState {
    Layout layout;
    ThrottleTable throttles;
    Packets packets;
    SwitchPulse pulses[GATEWAY_PULSE_CAPACITY];
    uint8_t pulse_count;
    SlotScan scan;
    int64_t last_packet_ms;
    Train train;
    TrainLearn learn;
    bool train_saved;
} GatewayState;

/** @param train_seed Seeds the train's timetable choices. */
void gateway_state_init(
    GatewayState *state,
    uint16_t throttle_id,
    const TrainConfig *train,
    bool train_saved,
    uint32_t train_seed
);

#endif
