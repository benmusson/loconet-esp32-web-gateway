/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stddef.h>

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

static bool train_function_numbers_unique(const TrainLoco *const loco) {
    for (size_t i = 0; i < loco->functions_count; i++) {
        for (size_t j = i + 1; j < loco->functions_count; j++) {
            if (loco->functions[i].number == loco->functions[j].number) return false;
        }
    }
    return true;
}

static size_t train_lights_count(const TrainLoco *const loco) {
    size_t count = 0;
    for (size_t i = 0; i < loco->functions_count; i++) count += loco->functions[i].lights ? 1 : 0;
    return count;
}

static const ApiTrainFunction *train_lights_function(const TrainLoco *const loco) {
    for (size_t i = 0; i < loco->functions_count; i++) {
        if (loco->functions[i].lights) return &loco->functions[i];
    }
    return NULL;
}

const char *train_config_problem(const TrainConfig *const config) {
    const ApiTrainFunction *const lights = train_lights_function(&config->train);
    if (!train_sensors_unique(config)) return "Two zones share a sensor";
    if (config->timetable.dwell_min_s > config->timetable.dwell_max_s) return "dwell_min_s is more than dwell_max_s";
    if (!train_function_numbers_unique(&config->train)) return "Two functions share a number";
    if (train_lights_count(&config->train) > 1) return "More than one function is the lights";
    if (lights && lights->momentary) return "The lights function is momentary";
    return NULL;
}

bool train_config_valid(const TrainConfig *const config) {
    return train_config_problem(config) == NULL;
}

uint32_t train_lights_mask(const TrainLoco *const loco) {
    const ApiTrainFunction *const lights = train_lights_function(loco);
    return lights ? LOCONET_FUNCTION(lights->number) : 0;
}
