/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_train.h"

#include <stdio.h>
#include <string.h>

#include "json_request.h"
#include "throttle.h"

#define JSON_TRAIN_MINUTES_PER_HOUR 60
#define JSON_TRAIN_HOURS_PER_DAY 24
#define JSON_TRAIN_STOP_DELAY_MAX_S 600
#define JSON_TRAIN_TIMEOUT_MIN_S 5
#define JSON_TRAIN_TIMEOUT_MAX_S 600
#define JSON_TRAIN_DWELL_MAX_S 3600

static bool json_train_integer(
    const cJSON *const parent,
    const char *const name,
    const int minimum,
    const int maximum,
    int *const out
) {
    const cJSON *const item = cJSON_GetObjectItemCaseSensitive(parent, name);
    if (!cJSON_IsNumber(item)) return false;
    const double value = item->valuedouble;
    if (value != (double)(int)value || value < minimum || value > maximum) return false;
    *out = (int)value;
    return true;
}

static bool json_train_u8(
    const cJSON *const parent,
    const char *const name,
    const int minimum,
    const int maximum,
    uint8_t *const out
) {
    int value;
    if (!json_train_integer(parent, name, minimum, maximum, &value)) return false;
    *out = (uint8_t)value;
    return true;
}

static bool json_train_u16(
    const cJSON *const parent,
    const char *const name,
    const int minimum,
    const int maximum,
    uint16_t *const out
) {
    int value;
    if (!json_train_integer(parent, name, minimum, maximum, &value)) return false;
    *out = (uint16_t)value;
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

static bool json_train_clock(const cJSON *const parent, const char *const name, uint16_t *const out) {
    const cJSON *const item = cJSON_GetObjectItemCaseSensitive(parent, name);
    unsigned hours;
    unsigned minutes;
    char rest;
    if (!cJSON_IsString(item) || strlen(item->valuestring) != JSON_TRAIN_CLOCK_SIZE - 1) return false;
    if (sscanf(item->valuestring, "%2u:%2u%c", &hours, &minutes, &rest) != 2) return false;
    if (hours >= JSON_TRAIN_HOURS_PER_DAY || minutes >= JSON_TRAIN_MINUTES_PER_HOUR) return false;
    *out = (uint16_t)(hours * JSON_TRAIN_MINUTES_PER_HOUR + minutes);
    return true;
}

static bool json_train_parse_zone(const cJSON *const item, TrainZone *const out) {
    return cJSON_IsObject(item)
        && json_train_text(item, "name", out->name, sizeof(out->name))
        && json_train_u16(item, "sensor", LOCONET_ADDRESS_MIN, LOCONET_ADDRESS_MAX, &out->sensor)
        && json_train_bool(item, "station", &out->station)
        && json_train_u8(item, "approach_speed", 0, THROTTLE_SPEED_MAX, &out->approach_speed)
        && json_train_u16(item, "stop_delay_s", 0, JSON_TRAIN_STOP_DELAY_MAX_S, &out->stop_delay_s)
        && json_train_u16(item, "timeout_s", JSON_TRAIN_TIMEOUT_MIN_S, JSON_TRAIN_TIMEOUT_MAX_S, &out->timeout_s);
}

static bool json_train_parse_function(const cJSON *const item, TrainFunction *const out) {
    return cJSON_IsObject(item)
        && json_train_u8(item, "number", 0, THROTTLE_FUNCTION_COUNT - 1, &out->number)
        && json_train_text(item, "label", out->label, sizeof(out->label))
        && json_train_bool(item, "momentary", &out->momentary);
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

static bool json_train_parse_timetable(const cJSON *const item, TrainTimetable *const out) {
    return cJSON_IsObject(item)
        && json_train_u8(item, "regular_speed", 0, THROTTLE_SPEED_MAX, &out->regular_speed)
        && json_train_u8(item, "leisurely_speed", 0, THROTTLE_SPEED_MAX, &out->leisurely_speed)
        && json_train_u8(item, "express_speed", 0, THROTTLE_SPEED_MAX, &out->express_speed)
        && json_train_u16(item, "dwell_min_s", 0, JSON_TRAIN_DWELL_MAX_S, &out->dwell_min_s)
        && json_train_u16(item, "dwell_max_s", 0, JSON_TRAIN_DWELL_MAX_S, &out->dwell_max_s)
        && json_train_u8(item, "reverse_percent", 0, TRAIN_PERCENT_MAX, &out->reverse_percent)
        && json_train_u8(item, "extra_laps_percent", 0, TRAIN_PERCENT_MAX, &out->extra_laps_percent)
        && json_train_u8(item, "extra_laps_max", 1, TRAIN_EXTRA_LAPS_LIMIT, &out->extra_laps_max)
        && json_train_u8(item, "pace_percent", 0, TRAIN_PERCENT_MAX, &out->pace_percent);
}

static bool json_train_parse_hours(const cJSON *const item, TrainHours *const out) {
    return cJSON_IsObject(item)
        && json_train_bool(item, "enabled", &out->enabled)
        && json_train_clock(item, "open", &out->open_minute)
        && json_train_clock(item, "close", &out->close_minute)
        && json_train_text(item, "time_zone", out->time_zone, sizeof(out->time_zone));
}

static bool json_train_parse_lights(const cJSON *const body, uint8_t *const out) {
    if (cJSON_IsNull(cJSON_GetObjectItemCaseSensitive(body, "lights_function"))) {
        *out = TRAIN_NO_FUNCTION;
        return true;
    }
    return json_train_u8(body, "lights_function", 0, THROTTLE_FUNCTION_COUNT - 1, out);
}

static const cJSON *json_train_member(const cJSON *const body, const char *const name) {
    return cJSON_GetObjectItemCaseSensitive(body, name);
}

bool json_parse_train_config(const cJSON *const body, TrainConfig *const out) {
    *out = (TrainConfig){.lights_function = TRAIN_NO_FUNCTION};
    const bool parsed = cJSON_IsObject(body)
                     && json_train_u16(body, "address", 0, THROTTLE_ADDRESS_MAX, &out->address)
                     && json_train_u8(body, "speed_limit", 0, THROTTLE_SPEED_MAX, &out->speed_limit)
                     && json_train_parse_lights(body, &out->lights_function)
                     && json_train_parse_zones(json_train_member(body, "zones"), out)
                     && json_train_parse_functions(json_train_member(body, "functions"), out)
                     && json_train_parse_timetable(json_train_member(body, "timetable"), &out->timetable)
                     && json_train_parse_hours(json_train_member(body, "hours"), &out->hours)
                     && json_train_bool(body, "guest_mode", &out->guest_mode);
    return parsed && train_config_valid(out);
}

bool json_parse_train_drive(const cJSON *const body, TrainDriveRequest *const out) {
    ThrottleDrive drive;
    if (!json_parse_drive(body, &drive) || drive.emergency_stop) return false;
    *out = (TrainDriveRequest){
        .set_speed = drive.set_speed,
        .speed = drive.speed,
        .set_direction = drive.set_direction,
        .direction = drive.direction,
        .function_mask = drive.function_mask,
        .functions = drive.functions,
    };
    return true;
}
