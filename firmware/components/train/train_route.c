/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_route.h"

uint8_t train_zone_ahead(const TrainConfig *const config, const uint8_t zone, const LocoNetDirection direction) {
    if (zone == TRAIN_NO_ZONE) return TRAIN_NO_ZONE;
    if (direction == LOCONET_DIRECTION_REVERSE) return zone <= 1 ? train_zone_count(config) : (uint8_t)(zone - 1);
    return zone >= train_zone_count(config) ? 1 : (uint8_t)(zone + 1);
}

uint8_t train_zone_distance(
    const TrainConfig *const config,
    const uint8_t from,
    const uint8_t to,
    const LocoNetDirection direction
) {
    uint8_t zone = from;
    for (uint8_t steps = 1; steps < train_zone_count(config); steps++) {
        zone = train_zone_ahead(config, zone, direction);
        if (zone == to) return steps;
    }
    return train_zone_count(config);
}

uint8_t train_station_ahead(const TrainConfig *const config, const uint8_t zone, const LocoNetDirection direction) {
    uint8_t candidate = zone;
    for (uint8_t steps = 0; steps < train_zone_count(config); steps++) {
        candidate = train_zone_ahead(config, candidate, direction);
        if (candidate != TRAIN_NO_ZONE && train_zone_config(config, candidate)->station) return candidate;
    }
    return TRAIN_NO_ZONE;
}

bool train_has_station(const TrainConfig *const config) {
    for (uint8_t i = 0; i < train_zone_count(config); i++) {
        if (config->zones[i].station) return true;
    }
    return false;
}

const TrainZone *train_zone_config(const TrainConfig *const config, const uint8_t zone) {
    return &config->zones[zone - 1];
}

uint8_t train_limited_speed(const TrainConfig *const config, const uint8_t speed) {
    return speed < config->train.speed_limit ? speed : config->train.speed_limit;
}

uint8_t train_pace_speed(const TrainConfig *const config, const TrainPace pace) {
    const uint8_t speeds[] = {
        [TRAIN_PACE_LEISURELY] = config->timetable.leisurely_speed,
        [TRAIN_PACE_REGULAR] = config->timetable.regular_speed,
        [TRAIN_PACE_EXPRESS] = config->timetable.express_speed,
    };
    return train_limited_speed(config, speeds[pace]);
}

int64_t train_scale_ms(const int64_t ms, const uint8_t speed, const uint8_t target_speed) {
    if (speed == 0 || target_speed == 0) return ms;
    return ms * speed / target_speed;
}
