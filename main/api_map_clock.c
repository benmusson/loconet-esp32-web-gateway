/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_clock.h"

#include <stdio.h>

#include "train.h"

#define API_MAP_MINUTES_PER_HOUR 60

void api_map_clock_text(const int minute, char out[API_MAP_CLOCK_SIZE]) {
    const unsigned minute_of_day = (unsigned)minute % TRAIN_MINUTES_PER_DAY;
    snprintf(
        out,
        API_MAP_CLOCK_SIZE,
        "%02u:%02u",
        minute_of_day / API_MAP_MINUTES_PER_HOUR,
        minute_of_day % API_MAP_MINUTES_PER_HOUR
    );
}

uint16_t api_map_clock_minute(const char *const text) {
    const int hours = (text[0] - '0') * 10 + (text[1] - '0');
    const int minutes = (text[3] - '0') * 10 + (text[4] - '0');
    return (uint16_t)(hours * API_MAP_MINUTES_PER_HOUR + minutes);
}
