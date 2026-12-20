/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_snapshot.h"

#include "api_map_status.h"
#include "api_map_train.h"

void api_map_snapshot(
    const GatewayState *const state,
    const Status *const status,
    const int64_t ts_ms,
    ApiMapSnapshotCursors *const cursors,
    ApiSnapshot *const out
) {
    *out = (ApiSnapshot){
        .ts = ts_ms,
        .slots = api_map_slots(&cursors->slots, &state->layout),
        .switches = api_map_switches(&cursors->switches, &state->layout),
        .sensors = api_map_sensors(&cursors->sensors, &state->layout),
        .throttles = api_map_throttles(&cursors->throttles, &state->throttles),
        .packets = api_map_packets(&cursors->packets, &state->packets),
    };
    api_map_status(status, &out->status);
    api_map_power(&state->layout.power, &out->power);
    api_map_train_status(&state->train, ts_ms, &out->train);
}
