/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway_state.h"

void gateway_state_init(GatewayState *const state, const uint16_t throttle_id) {
    *state = (GatewayState){.pulse_count = 0, .last_packet_ms = LAYOUT_NEVER};
    layout_init(&state->layout);
    throttle_table_init(&state->throttles, throttle_id);
    packets_init(&state->packets);
}
