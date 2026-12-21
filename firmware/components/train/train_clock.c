/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_clock.h"

#include <stdio.h>

void train_clock_text(const int minute, char out[TRAIN_CLOCK_SIZE]) {
    const unsigned minute_of_day = (unsigned)minute % TRAIN_MINUTES_PER_DAY;
    snprintf(
        out,
        TRAIN_CLOCK_SIZE,
        "%02u:%02u",
        minute_of_day / TRAIN_MINUTES_PER_HOUR,
        minute_of_day % TRAIN_MINUTES_PER_HOUR
    );
}

uint16_t train_clock_minute(const char *const text) {
    const int hours = (text[0] - '0') * 10 + (text[1] - '0');
    const int minutes = (text[3] - '0') * 10 + (text[4] - '0');
    return (uint16_t)(hours * TRAIN_MINUTES_PER_HOUR + minutes);
}

int train_clock_week_minute(const int day, const int minute_of_day) {
    return day * TRAIN_MINUTES_PER_DAY + minute_of_day;
}
