/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "local_clock.h"

#include <stdio.h>

#define CLOCK_DIGIT_BASE 10
#define XORSHIFT_FALLBACK_SEED 0x9E3779B9u

int clock_minute(const char *const text) {
    const int hours = (text[0] - '0') * CLOCK_DIGIT_BASE + (text[1] - '0');
    const int minutes = (text[3] - '0') * CLOCK_DIGIT_BASE + (text[4] - '0');
    return hours * CLOCK_MINUTES_PER_HOUR + minutes;
}

void clock_text(const int minute, char out[CLOCK_TEXT_SIZE]) {
    const unsigned of_day = (unsigned)minute % CLOCK_MINUTES_PER_DAY;
    snprintf(out, CLOCK_TEXT_SIZE, "%02u:%02u", of_day / CLOCK_MINUTES_PER_HOUR, of_day % CLOCK_MINUTES_PER_HOUR);
}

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
