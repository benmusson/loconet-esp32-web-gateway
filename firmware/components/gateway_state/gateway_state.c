/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway_state.h"

void gateway_state_init(
    GatewayState *const state,
    const uint16_t throttle_id,
    const TrainConfig *const train,
    const bool train_saved,
    const uint32_t train_seed
) {
    *state = (GatewayState){.pulse_count = 0, .last_packet_ms = LAYOUT_NEVER};
    layout_init(&state->layout);
    throttle_table_init(&state->throttles, throttle_id);
    packets_init(&state->packets);
    train_init(&state->train, train, train_seed);
    train_learn_init(&state->learn);
    state->train_saved = train_saved;
}
