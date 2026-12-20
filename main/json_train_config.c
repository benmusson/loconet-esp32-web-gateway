/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_train.h"

static cJSON *json_train_zone(const TrainZone *const zone) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "name", zone->name);
    cJSON_AddNumberToObject(object, "sensor", zone->sensor);
    cJSON_AddBoolToObject(object, "station", zone->station);
    cJSON_AddNumberToObject(object, "approach_speed", zone->approach_speed);
    cJSON_AddNumberToObject(object, "stop_delay_s", zone->stop_delay_s);
    cJSON_AddNumberToObject(object, "timeout_s", zone->timeout_s);
    return object;
}

static cJSON *json_train_function(const TrainFunction *const function) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "number", function->number);
    cJSON_AddStringToObject(object, "label", function->label);
    cJSON_AddBoolToObject(object, "momentary", function->momentary);
    return object;
}

static cJSON *json_train_timetable_config(const TrainTimetable *const timetable) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "regular_speed", timetable->regular_speed);
    cJSON_AddNumberToObject(object, "leisurely_speed", timetable->leisurely_speed);
    cJSON_AddNumberToObject(object, "express_speed", timetable->express_speed);
    cJSON_AddNumberToObject(object, "dwell_min_s", timetable->dwell_min_s);
    cJSON_AddNumberToObject(object, "dwell_max_s", timetable->dwell_max_s);
    cJSON_AddNumberToObject(object, "reverse_percent", timetable->reverse_percent);
    cJSON_AddNumberToObject(object, "extra_laps_percent", timetable->extra_laps_percent);
    cJSON_AddNumberToObject(object, "extra_laps_max", timetable->extra_laps_max);
    cJSON_AddNumberToObject(object, "pace_percent", timetable->pace_percent);
    return object;
}

static cJSON *json_train_hours_config(const TrainHours *const hours) {
    char open[JSON_TRAIN_CLOCK_SIZE];
    char close[JSON_TRAIN_CLOCK_SIZE];
    json_train_clock_text(hours->open_minute, open);
    json_train_clock_text(hours->close_minute, close);
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddBoolToObject(object, "enabled", hours->enabled);
    cJSON_AddStringToObject(object, "open", open);
    cJSON_AddStringToObject(object, "close", close);
    cJSON_AddStringToObject(object, "time_zone", hours->time_zone);
    return object;
}

static cJSON *json_train_lights(const uint8_t lights_function) {
    return lights_function == TRAIN_NO_FUNCTION ? cJSON_CreateNull() : cJSON_CreateNumber(lights_function);
}

static cJSON *json_train_zones(const TrainConfig *const config) {
    cJSON *const zones = cJSON_CreateArray();
    for (uint8_t i = 0; i < config->zone_count; i++) cJSON_AddItemToArray(zones, json_train_zone(&config->zones[i]));
    return zones;
}

static cJSON *json_train_function_list(const TrainConfig *const config) {
    cJSON *const functions = cJSON_CreateArray();
    for (uint8_t i = 0; i < config->function_count; i++) {
        cJSON_AddItemToArray(functions, json_train_function(&config->functions[i]));
    }
    return functions;
}

cJSON *json_train_config(const TrainConfig *const config) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "address", config->address);
    cJSON_AddNumberToObject(object, "speed_limit", config->speed_limit);
    cJSON_AddItemToObject(object, "lights_function", json_train_lights(config->lights_function));
    cJSON_AddItemToObject(object, "zones", json_train_zones(config));
    cJSON_AddItemToObject(object, "functions", json_train_function_list(config));
    cJSON_AddItemToObject(object, "timetable", json_train_timetable_config(&config->timetable));
    cJSON_AddItemToObject(object, "hours", json_train_hours_config(&config->hours));
    cJSON_AddBoolToObject(object, "guest_mode", config->guest_mode);
    return object;
}

cJSON *json_train_settings(const bool saved, const TrainConfig *const config) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddBoolToObject(object, "saved", saved);
    cJSON_AddItemToObject(object, "config", json_train_config(config));
    return object;
}
