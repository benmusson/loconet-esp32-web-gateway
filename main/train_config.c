/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>

#include "throttle.h"
#include "train.h"

#define TRAIN_DEFAULT_ADDRESS 2
#define TRAIN_DEFAULT_SPEED_LIMIT 80
#define TRAIN_DEFAULT_APPROACH_SPEED 20
#define TRAIN_DEFAULT_STOP_DELAY_S 3
#define TRAIN_DEFAULT_TIMEOUT_S 30
#define TRAIN_DEFAULT_OPEN (17 * 60)
#define TRAIN_DEFAULT_CLOSE (21 * 60)
#define TRAIN_FIRST_STATION_ZONE 2
#define TRAIN_SECOND_STATION_ZONE 4

static const TrainTimetable train_default_timetable = {
    .regular_speed = 40,
    .leisurely_speed = 25,
    .express_speed = 60,
    .dwell_min_s = 15,
    .dwell_max_s = 45,
    .reverse_percent = 30,
    .extra_laps_percent = 25,
    .extra_laps_max = 2,
    .pace_percent = 50,
};

static const TrainHours train_default_hours = {
    .enabled = false,
    .open_minute = TRAIN_DEFAULT_OPEN,
    .close_minute = TRAIN_DEFAULT_CLOSE,
    .time_zone = "UTC0",
};

static TrainZone train_default_zone(const uint8_t number) {
    TrainZone zone = {
        .sensor = number,
        .station = false,
        .approach_speed = TRAIN_DEFAULT_APPROACH_SPEED,
        .stop_delay_s = TRAIN_DEFAULT_STOP_DELAY_S,
        .timeout_s = TRAIN_DEFAULT_TIMEOUT_S,
    };
    snprintf(zone.name, sizeof(zone.name), "Zone %u", number);
    return zone;
}

static void train_default_station(TrainConfig *const config, const uint8_t zone, const char *const name) {
    TrainZone *const station = &config->zones[zone - 1];
    station->station = true;
    snprintf(station->name, sizeof(station->name), "%s", name);
}

void train_default_config(TrainConfig *const out) {
    const TrainFunction lights = {.number = 0, .label = "Lights", .momentary = false};
    *out = (TrainConfig){
        .address = TRAIN_DEFAULT_ADDRESS,
        .speed_limit = TRAIN_DEFAULT_SPEED_LIMIT,
        .lights_function = 0,
        .zone_count = TRAIN_ZONE_LIMIT,
        .function_count = 1,
        .functions = {lights},
        .timetable = train_default_timetable,
        .hours = train_default_hours,
        .guest_mode = false,
    };
    for (uint8_t i = 0; i < TRAIN_ZONE_LIMIT; i++) out->zones[i] = train_default_zone((uint8_t)(i + 1));
    train_default_station(out, TRAIN_FIRST_STATION_ZONE, "Station 1");
    train_default_station(out, TRAIN_SECOND_STATION_ZONE, "Station 2");
}

static bool train_zone_valid(const TrainZone *const zone) {
    return zone->name[0] != '\0'
        && zone->sensor >= LOCONET_ADDRESS_MIN
        && zone->sensor <= LOCONET_ADDRESS_MAX
        && zone->approach_speed <= THROTTLE_SPEED_MAX
        && zone->timeout_s > 0;
}

static bool train_sensors_unique(const TrainConfig *const config) {
    for (uint8_t i = 0; i < config->zone_count; i++) {
        for (uint8_t j = (uint8_t)(i + 1); j < config->zone_count; j++) {
            if (config->zones[i].sensor == config->zones[j].sensor) return false;
        }
    }
    return true;
}

static bool train_zones_valid(const TrainConfig *const config) {
    if (config->zone_count == 0 || config->zone_count > TRAIN_ZONE_LIMIT) return false;
    for (uint8_t i = 0; i < config->zone_count; i++) {
        if (!train_zone_valid(&config->zones[i])) return false;
    }
    return train_sensors_unique(config);
}

static bool train_functions_valid(const TrainConfig *const config) {
    if (config->function_count > TRAIN_FUNCTION_LIMIT) return false;
    for (uint8_t i = 0; i < config->function_count; i++) {
        if (config->functions[i].number >= THROTTLE_FUNCTION_COUNT || config->functions[i].label[0] == '\0') {
            return false;
        }
    }
    return config->lights_function == TRAIN_NO_FUNCTION || config->lights_function < THROTTLE_FUNCTION_COUNT;
}

static bool train_running_speed_valid(const uint8_t speed) {
    return speed > 0 && speed <= THROTTLE_SPEED_MAX;
}

static bool train_timetable_valid(const TrainTimetable *const timetable) {
    return train_running_speed_valid(timetable->regular_speed)
        && train_running_speed_valid(timetable->leisurely_speed)
        && train_running_speed_valid(timetable->express_speed)
        && timetable->dwell_min_s <= timetable->dwell_max_s
        && timetable->reverse_percent <= TRAIN_PERCENT_MAX
        && timetable->extra_laps_percent <= TRAIN_PERCENT_MAX
        && timetable->pace_percent <= TRAIN_PERCENT_MAX
        && timetable->extra_laps_max >= 1
        && timetable->extra_laps_max <= TRAIN_EXTRA_LAPS_LIMIT;
}

static bool train_hours_valid(const TrainHours *const hours) {
    return hours->open_minute < TRAIN_MINUTES_PER_DAY
        && hours->close_minute < TRAIN_MINUTES_PER_DAY
        && hours->time_zone[0] != '\0';
}

bool train_config_valid(const TrainConfig *const config) {
    return config->address <= THROTTLE_ADDRESS_MAX
        && config->speed_limit <= THROTTLE_SPEED_MAX
        && train_zones_valid(config)
        && train_functions_valid(config)
        && train_timetable_valid(&config->timetable)
        && train_hours_valid(&config->hours);
}

bool train_hours_contain(const TrainHours *const hours, const int minute) {
    if (hours->open_minute <= hours->close_minute) {
        return minute >= hours->open_minute && minute < hours->close_minute;
    }
    return minute >= hours->open_minute || minute < hours->close_minute;
}
