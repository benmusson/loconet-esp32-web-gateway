/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_train.h"

#include <stdio.h>
#include <string.h>

#include "json_request.h"
#include "loconet.h"
#include "throttle.h"

#define JSON_TRAIN_MESSAGE_SIZE 96
#define JSON_TRAIN_CLOCK_SIZE 6
#define JSON_TRAIN_MINUTES_PER_HOUR 60

static const char *const json_train_states[] = {
    [TRAIN_STOPPED] = "stopped",
    [TRAIN_STARTING] = "starting",
    [TRAIN_LOCATING] = "locating",
    [TRAIN_RUNNING] = "running",
    [TRAIN_APPROACHING] = "approaching",
    [TRAIN_DWELLING] = "dwelling",
    [TRAIN_STALLED] = "stalled",
};

static const char *json_train_zone_name(const Train *const train, const uint8_t zone) {
    return zone == TRAIN_NO_ZONE ? "the next zone" : train->config.zones[zone - 1].name;
}

static cJSON *json_train_message(const Train *const train) {
    char text[JSON_TRAIN_MESSAGE_SIZE];
    const char *const zone = json_train_zone_name(train, train->message_zone);
    switch (train->message) {
    case TRAIN_MESSAGE_STALLED:
        snprintf(text, sizeof(text), "Stopped: the train didn't reach %s in time", zone);
        break;
    case TRAIN_MESSAGE_NOT_FOUND:
        snprintf(text, sizeof(text), "Stopped: no zone detected the train");
        break;
    case TRAIN_MESSAGE_ZONE_SKIPPED:
        snprintf(text, sizeof(text), "%s didn't detect the train", zone);
        break;
    case TRAIN_MESSAGE_NO_CONTROL:
        snprintf(text, sizeof(text), "Couldn't take control of loco %u", train->config.address);
        break;
    case TRAIN_MESSAGE_POWER_OFF:
        snprintf(text, sizeof(text), "Stopped: track power went off");
        break;
    case TRAIN_MESSAGE_TAKEN_OVER:
        snprintf(text, sizeof(text), "Stopped: another throttle took loco %u", train->config.address);
        break;
    default:
        return cJSON_CreateNull();
    }
    return cJSON_CreateString(text);
}

static const char *const json_train_problems[] = {
    [TRAIN_MESSAGE_NONE] = NULL,
    [TRAIN_MESSAGE_STALLED] = "stalled",
    [TRAIN_MESSAGE_NOT_FOUND] = "not_found",
    [TRAIN_MESSAGE_ZONE_SKIPPED] = "zone_skipped",
    [TRAIN_MESSAGE_NO_CONTROL] = "no_control",
    [TRAIN_MESSAGE_TAKEN_OVER] = "taken_over",
    [TRAIN_MESSAGE_POWER_OFF] = "power_off",
};

static cJSON *json_train_problem(const TrainMessage message) {
    const char *const name = json_train_problems[message];
    return name ? cJSON_CreateString(name) : cJSON_CreateNull();
}

static cJSON *json_train_time(const int64_t ms) {
    return ms == TRAIN_NO_TIME ? cJSON_CreateNull() : cJSON_CreateNumber((double)ms);
}

static cJSON *json_train_zone_stats(const Train *const train) {
    cJSON *const array = cJSON_CreateArray();
    for (uint8_t i = 0; i < train->config.zone_count; i++) {
        const TrainZoneStats *const stats = &train->zone_stats[i];
        cJSON *const object = cJSON_CreateObject();
        cJSON_AddItemToObject(object, "entered_ms", json_train_time(stats->entered_ms));
        cJSON_AddItemToObject(object, "last_trip_ms", json_train_time(stats->last_trip_ms));
        cJSON_AddItemToObject(object, "average_trip_ms", json_train_time(stats->average_trip_ms));
        cJSON_AddItemToArray(array, object);
    }
    return array;
}

static cJSON *json_train_zone_number(const uint8_t zone) {
    return zone == TRAIN_NO_ZONE ? cJSON_CreateNull() : cJSON_CreateNumber(zone);
}

static void json_train_clock_text(const int minute, char *const out) {
    const unsigned minute_of_day = (unsigned)minute % TRAIN_MINUTES_PER_DAY;
    snprintf(
        out,
        JSON_TRAIN_CLOCK_SIZE,
        "%02u:%02u",
        minute_of_day / JSON_TRAIN_MINUTES_PER_HOUR,
        minute_of_day % JSON_TRAIN_MINUTES_PER_HOUR
    );
}

static cJSON *json_train_clock(const int minute) {
    if (minute == TRAIN_MINUTE_UNKNOWN) return cJSON_CreateNull();
    char text[JSON_TRAIN_CLOCK_SIZE];
    json_train_clock_text(minute, text);
    return cJSON_CreateString(text);
}

static cJSON *json_train_functions(const uint32_t functions) {
    cJSON *const array = cJSON_CreateArray();
    for (int function = 0; function < THROTTLE_FUNCTION_COUNT; function++) {
        cJSON_AddItemToArray(array, cJSON_CreateBool((functions & LOCONET_FUNCTION(function)) != 0));
    }
    return array;
}

static cJSON *json_train_show(const Train *const train) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddBoolToObject(object, "scheduled", train->show_known);
    cJSON_AddBoolToObject(object, "active", train->show_active);
    return object;
}

cJSON *json_train_status(const Train *const train, const int64_t now_ms) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "state", json_train_states[train->state]);
    cJSON_AddStringToObject(object, "mode", train->mode == TRAIN_MODE_ATTRACT ? "attract" : "manual");
    cJSON_AddBoolToObject(object, "finishing", train->finishing);
    cJSON_AddItemToObject(object, "zone", json_train_zone_number(train->zone));
    cJSON_AddItemToObject(object, "next_zone", json_train_zone_number(train_next_zone(train, train->zone)));
    cJSON_AddNumberToObject(object, "speed", train->speed);
    const int64_t departs_in_ms = train_departs_in_ms(train, now_ms);
    if (departs_in_ms < 0) {
        cJSON_AddNullToObject(object, "departs_in_ms");
    } else {
        cJSON_AddNumberToObject(object, "departs_in_ms", (double)departs_in_ms);
    }
    cJSON_AddItemToObject(object, "functions", json_train_functions(train->functions));
    cJSON_AddNumberToObject(object, "laps", train->laps);
    cJSON_AddItemToObject(object, "last_lap_ms", json_train_time(train->last_lap_ms));
    cJSON_AddItemToObject(object, "best_lap_ms", json_train_time(train->best_lap_ms));
    cJSON_AddItemToObject(object, "average_lap_ms", json_train_time(train->average_lap_ms));
    cJSON_AddItemToObject(object, "problem", json_train_problem(train->message));
    cJSON_AddItemToObject(object, "zones", json_train_zone_stats(train));
    cJSON_AddNumberToObject(object, "running_ms", (double)train->running_ms);
    cJSON_AddItemToObject(object, "message", json_train_message(train));
    cJSON_AddItemToObject(object, "show", json_train_show(train));
    cJSON_AddItemToObject(object, "time", json_train_clock(train->minute));
    return object;
}

static cJSON *json_train_zone(const TrainZone *const zone) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "name", zone->name);
    cJSON_AddNumberToObject(object, "sensor", zone->sensor);
    cJSON_AddBoolToObject(object, "station", zone->station);
    cJSON_AddNumberToObject(object, "approach_speed", zone->approach_speed);
    cJSON_AddNumberToObject(object, "stop_delay_s", zone->stop_delay_s);
    cJSON_AddNumberToObject(object, "dwell_s", zone->dwell_s);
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

static cJSON *json_train_schedule(const TrainSchedule *const schedule) {
    char start[JSON_TRAIN_CLOCK_SIZE];
    char end[JSON_TRAIN_CLOCK_SIZE];
    json_train_clock_text(schedule->start_minute, start);
    json_train_clock_text(schedule->end_minute, end);
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddBoolToObject(object, "enabled", schedule->enabled);
    cJSON_AddStringToObject(object, "start", start);
    cJSON_AddStringToObject(object, "end", end);
    cJSON_AddStringToObject(object, "time_zone", schedule->time_zone);
    return object;
}

static cJSON *json_train_lights(const uint8_t lights_function) {
    return lights_function == TRAIN_NO_FUNCTION ? cJSON_CreateNull() : cJSON_CreateNumber(lights_function);
}

cJSON *json_train_config(const TrainConfig *const config) {
    cJSON *const zones = cJSON_CreateArray();
    for (uint8_t i = 0; i < config->zone_count; i++) cJSON_AddItemToArray(zones, json_train_zone(&config->zones[i]));
    cJSON *const functions = cJSON_CreateArray();
    for (uint8_t i = 0; i < config->function_count; i++) {
        cJSON_AddItemToArray(functions, json_train_function(&config->functions[i]));
    }
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "address", config->address);
    cJSON_AddNumberToObject(object, "cruise_speed", config->cruise_speed);
    cJSON_AddNumberToObject(object, "speed_limit", config->speed_limit);
    cJSON_AddItemToObject(object, "lights_function", json_train_lights(config->lights_function));
    cJSON_AddItemToObject(object, "zones", zones);
    cJSON_AddItemToObject(object, "functions", functions);
    cJSON_AddItemToObject(object, "schedule", json_train_schedule(&config->schedule));
    cJSON_AddBoolToObject(object, "guest_mode", config->guest_mode);
    return object;
}

cJSON *json_train_settings(const bool saved, const TrainConfig *const config) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddBoolToObject(object, "saved", saved);
    cJSON_AddItemToObject(object, "config", json_train_config(config));
    return object;
}

static bool json_train_integer(const cJSON *const parent, const char *const name, const int maximum, int *const out) {
    const cJSON *const item = cJSON_GetObjectItemCaseSensitive(parent, name);
    if (!cJSON_IsNumber(item)) return false;
    const double value = item->valuedouble;
    if (value != (double)(int)value || value < 0 || value > maximum) return false;
    *out = (int)value;
    return true;
}

static bool json_train_text(const cJSON *const parent, const char *const name, char *const out, const size_t size) {
    const cJSON *const item = cJSON_GetObjectItemCaseSensitive(parent, name);
    if (!cJSON_IsString(item)) return false;
    const size_t length = strlen(item->valuestring);
    if (length == 0 || length >= size) return false;
    memcpy(out, item->valuestring, length + 1);
    return true;
}

static bool json_train_bool(const cJSON *const parent, const char *const name, bool *const out) {
    const cJSON *const item = cJSON_GetObjectItemCaseSensitive(parent, name);
    if (!cJSON_IsBool(item)) return false;
    *out = cJSON_IsTrue(item);
    return true;
}

static bool json_train_clock_parse(const cJSON *const parent, const char *const name, uint16_t *const out) {
    const cJSON *const item = cJSON_GetObjectItemCaseSensitive(parent, name);
    unsigned hours;
    unsigned minutes;
    char rest;
    if (!cJSON_IsString(item) || strlen(item->valuestring) != JSON_TRAIN_CLOCK_SIZE - 1) return false;
    if (sscanf(item->valuestring, "%2u:%2u%c", &hours, &minutes, &rest) != 2) return false;
    if (hours > 23 || minutes >= JSON_TRAIN_MINUTES_PER_HOUR) return false;
    *out = (uint16_t)(hours * JSON_TRAIN_MINUTES_PER_HOUR + minutes);
    return true;
}

static bool json_train_parse_zone(const cJSON *const item, TrainZone *const out) {
    int sensor;
    int approach_speed;
    int stop_delay;
    int dwell;
    int timeout;
    const bool parsed = cJSON_IsObject(item)
                     && json_train_text(item, "name", out->name, sizeof(out->name))
                     && json_train_integer(item, "sensor", LOCONET_ADDRESS_MAX, &sensor)
                     && json_train_bool(item, "station", &out->station)
                     && json_train_integer(item, "approach_speed", THROTTLE_SPEED_MAX, &approach_speed)
                     && json_train_integer(item, "stop_delay_s", 600, &stop_delay)
                     && json_train_integer(item, "dwell_s", 3600, &dwell)
                     && json_train_integer(item, "timeout_s", 600, &timeout);
    if (!parsed || sensor < LOCONET_ADDRESS_MIN || timeout < 5) return false;
    out->sensor = (uint16_t)sensor;
    out->approach_speed = (uint8_t)approach_speed;
    out->stop_delay_s = (uint16_t)stop_delay;
    out->dwell_s = (uint16_t)dwell;
    out->timeout_s = (uint16_t)timeout;
    return true;
}

static bool json_train_parse_function(const cJSON *const item, TrainFunction *const out) {
    int number;
    const bool parsed = cJSON_IsObject(item)
                     && json_train_integer(item, "number", THROTTLE_FUNCTION_COUNT - 1, &number)
                     && json_train_text(item, "label", out->label, sizeof(out->label))
                     && json_train_bool(item, "momentary", &out->momentary);
    if (parsed) out->number = (uint8_t)number;
    return parsed;
}

static bool json_train_parse_zones(const cJSON *const array, TrainConfig *const out) {
    const int count = cJSON_GetArraySize(array);
    if (!cJSON_IsArray(array) || count < 1 || count > TRAIN_ZONE_LIMIT) return false;
    out->zone_count = (uint8_t)count;
    for (int i = 0; i < count; i++) {
        if (!json_train_parse_zone(cJSON_GetArrayItem(array, i), &out->zones[i])) return false;
    }
    return true;
}

static bool json_train_parse_functions(const cJSON *const array, TrainConfig *const out) {
    const int count = cJSON_GetArraySize(array);
    if (!cJSON_IsArray(array) || count > TRAIN_FUNCTION_LIMIT) return false;
    out->function_count = (uint8_t)count;
    for (int i = 0; i < count; i++) {
        if (!json_train_parse_function(cJSON_GetArrayItem(array, i), &out->functions[i])) return false;
    }
    return true;
}

static bool json_train_parse_schedule(const cJSON *const item, TrainSchedule *const out) {
    return cJSON_IsObject(item)
        && json_train_bool(item, "enabled", &out->enabled)
        && json_train_clock_parse(item, "start", &out->start_minute)
        && json_train_clock_parse(item, "end", &out->end_minute)
        && json_train_text(item, "time_zone", out->time_zone, sizeof(out->time_zone));
}

static bool json_train_parse_lights(const cJSON *const body, uint8_t *const out) {
    const cJSON *const item = cJSON_GetObjectItemCaseSensitive(body, "lights_function");
    if (cJSON_IsNull(item)) {
        *out = TRAIN_NO_FUNCTION;
        return true;
    }
    int number;
    if (!json_train_integer(body, "lights_function", THROTTLE_FUNCTION_COUNT - 1, &number)) return false;
    *out = (uint8_t)number;
    return true;
}

bool json_parse_train_config(const cJSON *const body, TrainConfig *const out) {
    int address;
    int cruise_speed;
    int speed_limit;
    *out = (TrainConfig){.lights_function = TRAIN_NO_FUNCTION};
    const bool parsed = cJSON_IsObject(body)
                     && json_train_integer(body, "address", THROTTLE_ADDRESS_MAX, &address)
                     && json_train_integer(body, "cruise_speed", THROTTLE_SPEED_MAX, &cruise_speed)
                     && json_train_integer(body, "speed_limit", THROTTLE_SPEED_MAX, &speed_limit)
                     && json_train_parse_lights(body, &out->lights_function)
                     && json_train_parse_zones(cJSON_GetObjectItemCaseSensitive(body, "zones"), out)
                     && json_train_parse_functions(cJSON_GetObjectItemCaseSensitive(body, "functions"), out)
                     && json_train_parse_schedule(cJSON_GetObjectItemCaseSensitive(body, "schedule"), &out->schedule)
                     && json_train_bool(body, "guest_mode", &out->guest_mode);
    if (!parsed) return false;
    out->address = (uint16_t)address;
    out->cruise_speed = (uint8_t)cruise_speed;
    out->speed_limit = (uint8_t)speed_limit;
    return train_config_valid(out);
}

bool json_parse_train_drive(const cJSON *const body, TrainDriveRequest *const out) {
    ThrottleDrive drive;
    if (!json_parse_drive(body, &drive) || drive.set_direction || drive.emergency_stop) return false;
    *out = (TrainDriveRequest){
        .set_speed = drive.set_speed,
        .speed = drive.speed,
        .function_mask = drive.function_mask,
        .functions = drive.functions,
    };
    return true;
}
