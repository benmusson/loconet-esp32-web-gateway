/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>

#include "train_clock.h"
#include "train_saved.h"

#define TRAIN_SAVED_FIRST_VERSION 1
#define TRAIN_SAVED_DEFAULT_LIGHTS 0
#define TRAIN_FUNCTION_LIMIT ((int)(sizeof(((TrainLoco *)0)->functions) / sizeof(ApiTrainFunction)))

typedef void (*TrainSavedMigration)(cJSON *json);

static cJSON *train_saved_object(cJSON *const parent, const char *const name) {
    cJSON *const existing = cJSON_GetObjectItemCaseSensitive(parent, name);
    if (cJSON_IsObject(existing)) return existing;
    cJSON_DeleteItemFromObjectCaseSensitive(parent, name);
    return cJSON_AddObjectToObject(parent, name);
}

static void train_saved_move(cJSON *const from, const char *const name, cJSON *const to, const char *const new_name) {
    cJSON *const item = cJSON_DetachItemFromObjectCaseSensitive(from, name);
    if (!item) return;
    cJSON_DeleteItemFromObjectCaseSensitive(to, new_name);
    cJSON_AddItemToObject(to, new_name, item);
}

static void train_saved_cruise_speed(cJSON *const json) {
    const cJSON *const cruise = cJSON_GetObjectItemCaseSensitive(json, "cruise_speed");
    if (cJSON_IsNumber(cruise) && cruise->valuedouble >= 1) {
        train_saved_move(json, "cruise_speed", train_saved_object(json, "timetable"), "regular_speed");
    }
    cJSON_DeleteItemFromObjectCaseSensitive(json, "cruise_speed");
}

static void train_saved_schedule_to_hours(cJSON *const json) {
    cJSON *const schedule = cJSON_DetachItemFromObjectCaseSensitive(json, "schedule");
    if (!schedule) return;
    train_saved_move(schedule, "start", schedule, "open");
    train_saved_move(schedule, "end", schedule, "close");
    cJSON_DeleteItemFromObjectCaseSensitive(json, "hours");
    cJSON_AddItemToObject(json, "hours", schedule);
}

static void train_saved_zone_dwell(cJSON *const json) {
    cJSON *zone;
    cJSON_ArrayForEach(zone, cJSON_GetObjectItemCaseSensitive(json, "zones")) {
        cJSON_DeleteItemFromObjectCaseSensitive(zone, "dwell_s");
    }
}

static void train_saved_from_1(cJSON *const json) {
    train_saved_cruise_speed(json);
    train_saved_schedule_to_hours(json);
    train_saved_zone_dwell(json);
}

static void train_saved_from_2(cJSON *const json) {
    cJSON_DeleteItemFromObjectCaseSensitive(json, "guest_mode");
}

static void train_saved_daily_schedule(cJSON *const json) {
    cJSON *const schedule = cJSON_DetachItemFromObjectCaseSensitive(json, "hours");
    if (!cJSON_IsObject(schedule)) {
        cJSON_Delete(schedule);
        return;
    }
    cJSON *const start = cJSON_DetachItemFromObjectCaseSensitive(schedule, "open");
    cJSON *const stop = cJSON_DetachItemFromObjectCaseSensitive(schedule, "close");
    cJSON *const days = cJSON_CreateArray();
    for (int day = 0; day < TRAIN_DAYS_PER_WEEK; day++) {
        cJSON *const window = cJSON_CreateObject();
        cJSON_AddBoolToObject(window, "enabled", true);
        if (start) cJSON_AddItemToObject(window, "start", cJSON_Duplicate(start, true));
        if (stop) cJSON_AddItemToObject(window, "stop", cJSON_Duplicate(stop, true));
        cJSON_AddItemToArray(days, window);
    }
    cJSON_Delete(start);
    cJSON_Delete(stop);
    cJSON_DeleteItemFromObjectCaseSensitive(schedule, "days");
    cJSON_AddItemToObject(schedule, "days", days);
    cJSON_DeleteItemFromObjectCaseSensitive(json, "schedule");
    cJSON_AddItemToObject(json, "schedule", schedule);
}

static cJSON *train_saved_function(cJSON *const functions, const int number) {
    cJSON *function;
    cJSON_ArrayForEach(function, functions) {
        const cJSON *const function_number = cJSON_GetObjectItemCaseSensitive(function, "number");
        if (cJSON_IsNumber(function_number) && function_number->valueint == number) return function;
    }
    return NULL;
}

static void train_saved_mark_lights(cJSON *const function) {
    cJSON_DeleteItemFromObjectCaseSensitive(function, "momentary");
    cJSON_DeleteItemFromObjectCaseSensitive(function, "lights");
    cJSON_AddBoolToObject(function, "momentary", false);
    cJSON_AddBoolToObject(function, "lights", true);
}

static cJSON *train_saved_lights_button(const int number) {
    cJSON *const button = cJSON_CreateObject();
    cJSON_AddNumberToObject(button, "number", number);
    cJSON_AddStringToObject(button, "label", "Lights");
    return button;
}

static void train_saved_add_lights(cJSON *const functions, const int number) {
    if (cJSON_GetArraySize(functions) >= TRAIN_FUNCTION_LIMIT) return;
    cJSON *const lights = train_saved_lights_button(number);
    train_saved_mark_lights(lights);
    cJSON_AddItemToArray(functions, lights);
}

static cJSON *train_saved_functions(cJSON *const loco) {
    cJSON *const functions = cJSON_GetObjectItemCaseSensitive(loco, "functions");
    if (cJSON_IsArray(functions)) return functions;
    cJSON_DeleteItemFromObjectCaseSensitive(loco, "functions");
    cJSON *const defaults = cJSON_AddArrayToObject(loco, "functions");
    cJSON_AddItemToArray(defaults, train_saved_lights_button(TRAIN_SAVED_DEFAULT_LIGHTS));
    return defaults;
}

static void train_saved_lights(cJSON *const json, cJSON *const loco) {
    cJSON *const lights = cJSON_DetachItemFromObjectCaseSensitive(json, "lights_function");
    const bool none = cJSON_IsNull(lights);
    const int number = cJSON_IsNumber(lights) ? lights->valueint : TRAIN_SAVED_DEFAULT_LIGHTS;
    cJSON_Delete(lights);
    cJSON *const functions = train_saved_functions(loco);
    if (none) return;
    cJSON *const existing = train_saved_function(functions, number);
    if (existing) {
        train_saved_mark_lights(existing);
    } else {
        train_saved_add_lights(functions, number);
    }
}

static void train_saved_loco(cJSON *const json) {
    cJSON *const loco = train_saved_object(json, "train");
    train_saved_move(json, "address", loco, "address");
    train_saved_move(json, "speed_limit", loco, "speed_limit");
    train_saved_move(json, "functions", loco, "functions");
    train_saved_lights(json, loco);
}

static void train_saved_from_3(cJSON *const json) {
    train_saved_daily_schedule(json);
    train_saved_loco(json);
}

static const TrainSavedMigration train_saved_migrations[TRAIN_SAVED_VERSION] = {
    [1] = train_saved_from_1,
    [2] = train_saved_from_2,
    [3] = train_saved_from_3,
};

static int train_saved_version(const cJSON *const json) {
    const cJSON *const version = cJSON_GetObjectItemCaseSensitive(json, "version");
    return cJSON_IsNumber(version) ? version->valueint : TRAIN_SAVED_FIRST_VERSION;
}

bool train_saved_migrate(cJSON *const json, ApiError *const error) {
    if (!cJSON_IsObject(json)) {
        snprintf(error->message, sizeof(error->message), "not an object");
        return false;
    }
    const int version = train_saved_version(json);
    if (version < TRAIN_SAVED_FIRST_VERSION || version > TRAIN_SAVED_VERSION) {
        snprintf(error->message, sizeof(error->message), "version %d is unknown to this firmware", version);
        return false;
    }
    for (int from = version; from < TRAIN_SAVED_VERSION; from++) train_saved_migrations[from](json);
    cJSON_DeleteItemFromObjectCaseSensitive(json, "version");
    return true;
}
