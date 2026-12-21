/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>

#include "train_saved.h"

#define TRAIN_SAVED_FIRST_VERSION 1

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

static void train_saved_schedule(cJSON *const json) {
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
    train_saved_schedule(json);
    train_saved_zone_dwell(json);
}

static void train_saved_from_2(cJSON *const json) {
    cJSON_DeleteItemFromObjectCaseSensitive(json, "guest_mode");
}

static const TrainSavedMigration train_saved_migrations[TRAIN_SAVED_VERSION] = {
    [1] = train_saved_from_1,
    [2] = train_saved_from_2,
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
