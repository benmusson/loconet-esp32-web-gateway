/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "xorshift.h"

#define XORSHIFT_FALLBACK_SEED 0x9E3779B9u

uint32_t xorshift_seed(const uint32_t seed) {
    return seed == 0 ? XORSHIFT_FALLBACK_SEED : seed;
}

uint32_t xorshift_next(uint32_t *const state) {
    uint32_t value = *state;
    value ^= value << 13;
    value ^= value >> 17;
    value ^= value << 5;
    *state = value;
    return value;
}
