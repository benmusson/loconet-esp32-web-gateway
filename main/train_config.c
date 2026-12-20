/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_clock.h"
#include "train.h"

void train_default_config(TrainConfig *const out) {
    *out = api_train_config_default;
}

uint8_t train_zone_count(const TrainConfig *const config) {
    return (uint8_t)config->zones_count;
}

static bool train_sensors_unique(const TrainConfig *const config) {
    for (uint8_t i = 0; i < train_zone_count(config); i++) {
        for (uint8_t j = (uint8_t)(i + 1); j < train_zone_count(config); j++) {
            if (config->zones[i].sensor == config->zones[j].sensor) return false;
        }
    }
    return true;
}

bool train_config_valid(const TrainConfig *const config) {
    return config->zones_count >= 1
        && config->zones_count <= TRAIN_ZONE_LIMIT
        && config->functions_count <= TRAIN_FUNCTION_LIMIT
        && config->timetable.dwell_min_s <= config->timetable.dwell_max_s
        && train_sensors_unique(config);
}

bool train_hours_contain(const TrainHours *const hours, const int minute) {
    const int open = train_clock_minute(hours->open);
    const int close = train_clock_minute(hours->close);
    if (open <= close) return minute >= open && minute < close;
    return minute >= open || minute < close;
}
