/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_train.h"

#include <stdio.h>

#include "json_layout.h"
#include "throttle.h"
#include "train_estimate.h"

#define JSON_TRAIN_MESSAGE_SIZE 96
#define JSON_TRAIN_MINUTES_PER_HOUR 60

static const char *const json_train_states[] = {
    [TRAIN_STOPPED] = "stopped",
    [TRAIN_STARTING] = "starting",
    [TRAIN_LOCATING] = "locating",
    [TRAIN_RUNNING] = "running",
    [TRAIN_ARRIVING] = "arriving",
    [TRAIN_BOARDING] = "boarding",
    [TRAIN_STALLED] = "stalled",
};

static const char *const json_train_modes[] = {
    [TRAIN_MODE_MANUAL] = "manual",
    [TRAIN_MODE_TIMETABLE] = "timetable",
};

static const char *const json_train_paces[] = {
    [TRAIN_PACE_LEISURELY] = "leisurely",
    [TRAIN_PACE_REGULAR] = "regular",
    [TRAIN_PACE_EXPRESS] = "express",
};

static const char *const json_train_problems[] = {
    [TRAIN_MESSAGE_NONE] = NULL,
    [TRAIN_MESSAGE_STALLED] = "stalled",
    [TRAIN_MESSAGE_NOT_FOUND] = "not_found",
    [TRAIN_MESSAGE_ZONE_SKIPPED] = "zone_skipped",
    [TRAIN_MESSAGE_NO_CONTROL] = "no_control",
    [TRAIN_MESSAGE_TAKEN_OVER] = "taken_over",
    [TRAIN_MESSAGE_POWER_OFF] = "power_off",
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

static cJSON *json_train_problem(const TrainMessage message) {
    const char *const name = json_train_problems[message];
    return name ? cJSON_CreateString(name) : cJSON_CreateNull();
}

static cJSON *json_train_time(const int64_t ms) {
    return ms == TRAIN_NO_TIME ? cJSON_CreateNull() : cJSON_CreateNumber((double)ms);
}

static cJSON *json_train_zone_number(const uint8_t zone) {
    return zone == TRAIN_NO_ZONE ? cJSON_CreateNull() : cJSON_CreateNumber(zone);
}

static cJSON *json_train_zone_stats(const Train *const train) {
    cJSON *const array = cJSON_CreateArray();
    for (uint8_t i = 0; i < train->config.zone_count; i++) {
        const TrainZoneStats *const stats = &train->zone_stats[i];
        cJSON *const object = cJSON_CreateObject();
        cJSON_AddItemToObject(object, "entered_ms", json_train_time(stats->entered_ms));
        cJSON_AddItemToObject(object, "last_ms", json_train_time(stats->last_ms));
        cJSON_AddItemToObject(object, "average_ms", json_train_time(stats->average_ms));
        cJSON_AddItemToArray(array, object);
    }
    return array;
}

static cJSON *json_train_trip(const TrainTrip *const trip, const TrainTripTimes *const times) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddItemToObject(object, "from", json_train_zone_number(trip->from));
    cJSON_AddNumberToObject(object, "to", trip->to);
    cJSON_AddStringToObject(object, "direction", json_direction_name(trip->direction));
    cJSON_AddStringToObject(object, "pace", json_train_paces[trip->pace]);
    cJSON_AddNumberToObject(object, "laps", trip->laps);
    cJSON_AddItemToObject(object, "departs_in_ms", json_train_time(times->departs_in_ms));
    cJSON_AddItemToObject(object, "arrives_in_ms", json_train_time(times->arrives_in_ms));
    return object;
}

static cJSON *json_train_timetable(const Train *const train, const int64_t now_ms) {
    cJSON *const array = cJSON_CreateArray();
    if (train->mode != TRAIN_MODE_TIMETABLE) return array;
    TrainTripTimes times[TRAIN_TIMETABLE_LENGTH];
    train_estimate_plan(train, now_ms, times);
    for (uint8_t i = 0; i < train->plan_count; i++) {
        cJSON_AddItemToArray(array, json_train_trip(&train->plan[i], &times[i]));
    }
    return array;
}

void json_train_clock_text(const int minute, char out[JSON_TRAIN_CLOCK_SIZE]) {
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

static cJSON *json_train_hours(const Train *const train) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddBoolToObject(object, "scheduled", train->hours_known);
    cJSON_AddBoolToObject(object, "open", train->hours_open);
    return object;
}

cJSON *json_train_status(const Train *const train, const int64_t now_ms) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "state", json_train_states[train->state]);
    cJSON_AddStringToObject(object, "mode", json_train_modes[train->mode]);
    cJSON_AddBoolToObject(object, "finishing", train->finishing);
    cJSON_AddStringToObject(object, "direction", json_direction_name(train->direction));
    cJSON_AddItemToObject(object, "zone", json_train_zone_number(train->zone));
    cJSON_AddItemToObject(object, "next_zone", json_train_zone_number(train_next_zone(train, train->zone)));
    cJSON_AddNumberToObject(object, "speed", train->speed);
    cJSON_AddItemToObject(object, "functions", json_train_functions(train->functions));
    cJSON_AddItemToObject(object, "timetable", json_train_timetable(train, now_ms));
    cJSON_AddNumberToObject(object, "trips", train->trips);
    cJSON_AddItemToObject(object, "problem", json_train_problem(train->message));
    cJSON_AddItemToObject(object, "zones", json_train_zone_stats(train));
    cJSON_AddNumberToObject(object, "running_ms", (double)train->running_ms);
    cJSON_AddItemToObject(object, "message", json_train_message(train));
    cJSON_AddItemToObject(object, "hours", json_train_hours(train));
    cJSON_AddItemToObject(object, "time", json_train_clock(train->minute));
    return object;
}
