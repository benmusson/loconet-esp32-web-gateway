/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_map_train.h"
#include "test.h"

static const cJSON *member(const cJSON *const object, const char *const name) {
    return cJSON_GetObjectItemCaseSensitive(object, name);
}

static const char *text_of(const cJSON *const object, const char *const name) {
    return member(object, name)->valuestring;
}

static bool round_trips(const TrainConfig *const config, TrainConfig *const out) {
    ApiTrainConfig wire;
    api_map_train_config(config, &wire);
    cJSON *const json = api_train_config_to_json(&wire);
    ApiError error;
    const bool decoded = api_train_config_from_json(json, &wire, &error);
    cJSON_Delete(json);
    if (decoded) api_map_train_config_from_wire(&wire, out);
    return decoded;
}

static cJSON *status_json(const Train *const train, const int64_t now_ms) {
    ApiTrainStatus status;
    api_map_train_status(train, now_ms, &status);
    return api_train_status_to_json(&status);
}

static void the_defaults_come_from_the_schema(void) {
    TrainConfig config;
    train_default_config(&config);
    TEST_ASSERT(config.address == 2 && config.speed_limit == 80 && config.lights_function == 0);
    TEST_ASSERT(config.zone_count == TRAIN_ZONE_LIMIT && config.function_count == 1);
    TEST_ASSERT(strcmp(config.zones[1].name, "Station 1") == 0 && config.zones[1].station);
    TEST_ASSERT(strcmp(config.zones[3].name, "Station 2") == 0 && config.zones[3].station);
    TEST_ASSERT(strcmp(config.zones[4].name, "Zone 5") == 0 && config.zones[4].sensor == 5);
    TEST_ASSERT(config.zones[0].approach_speed == 20 && config.zones[0].timeout_s == 30);
    TEST_ASSERT(config.timetable.regular_speed == 40 && config.timetable.dwell_max_s == 45);
    TEST_ASSERT(config.hours.open_minute == 17 * 60 && config.hours.close_minute == 21 * 60);
    TEST_ASSERT(strcmp(config.hours.time_zone, "UTC0") == 0 && !config.hours.enabled);
    TEST_ASSERT(strcmp(config.functions[0].label, "Lights") == 0 && train_config_valid(&config));
}

static void a_config_round_trips(void) {
    TrainConfig config;
    TrainConfig parsed;
    train_default_config(&config);
    config.hours.close_minute = 2 * 60 + 30;
    config.timetable.reverse_percent = 100;
    TEST_ASSERT(round_trips(&config, &parsed));
    TEST_ASSERT(memcmp(&config, &parsed, sizeof(config)) == 0);
}

static void no_lights_function_is_null(void) {
    TrainConfig config;
    TrainConfig parsed;
    train_default_config(&config);
    config.lights_function = TRAIN_NO_FUNCTION;
    ApiTrainConfig wire;
    api_map_train_config(&config, &wire);
    cJSON *const json = api_train_config_to_json(&wire);
    TEST_ASSERT(cJSON_IsNull(member(json, "lights_function")));
    cJSON_Delete(json);
    TEST_ASSERT(round_trips(&config, &parsed) && parsed.lights_function == TRAIN_NO_FUNCTION);
}

static void a_stalled_train_names_the_zone_it_missed(void) {
    TrainConfig config;
    Train train;
    train_default_config(&config);
    strcpy(config.zones[4].name, "Church");
    train_init(&train, &config, 1);
    train.state = TRAIN_STALLED;
    train.message = TRAIN_MESSAGE_STALLED;
    train.message_zone = 5;
    cJSON *const json = status_json(&train, 0);
    TEST_ASSERT(strcmp(text_of(json, "message"), "Stopped: the train didn't reach Church in time") == 0);
    TEST_ASSERT(strcmp(text_of(json, "problem"), "stalled") == 0);
    cJSON_Delete(json);
}

static void the_status_shows_the_timetable(void) {
    TrainConfig config;
    Train train;
    train_default_config(&config);
    train_init(&train, &config, 1);
    train.mode = TRAIN_MODE_TIMETABLE;
    train.state = TRAIN_BOARDING;
    train.direction = LOCONET_DIRECTION_REVERSE;
    train.zone = 2;
    train.deadline_ms = 9000;
    train.trips = 3;
    const TrainTrip trip = {.from = 2, .to = 4, .direction = LOCONET_DIRECTION_REVERSE, .pace = TRAIN_PACE_EXPRESS};
    train.plan[0] = trip;
    train.plan_count = 1;
    cJSON *const json = status_json(&train, 4000);
    const cJSON *const first = cJSON_GetArrayItem(member(json, "timetable"), 0);
    TEST_ASSERT(strcmp(text_of(json, "state"), "boarding") == 0 && strcmp(text_of(json, "mode"), "timetable") == 0);
    TEST_ASSERT(strcmp(text_of(json, "direction"), "reverse") == 0);
    TEST_ASSERT(member(json, "next_zone")->valueint == 1 && member(json, "trips")->valueint == 3);
    TEST_ASSERT(strcmp(text_of(first, "pace"), "express") == 0);
    TEST_ASSERT(member(first, "departs_in_ms")->valueint == 5000);
    TEST_ASSERT(cJSON_IsNull(member(first, "arrives_in_ms")) && cJSON_IsNull(member(json, "problem")));
    TEST_ASSERT(cJSON_IsNull(member(json, "message")) && cJSON_IsNull(member(json, "time")));
    cJSON_Delete(json);
}

static void manual_mode_has_no_timetable(void) {
    TrainConfig config;
    Train train;
    train_default_config(&config);
    train_init(&train, &config, 1);
    train.plan_count = 1;
    train.minute = 17 * 60 + 5;
    cJSON *const json = status_json(&train, 0);
    TEST_ASSERT(cJSON_GetArraySize(member(json, "timetable")) == 0);
    TEST_ASSERT(cJSON_GetArraySize(member(json, "zones")) == TRAIN_ZONE_LIMIT);
    TEST_ASSERT(strcmp(text_of(json, "mode"), "manual") == 0 && strcmp(text_of(json, "time"), "17:05") == 0);
    cJSON_Delete(json);
}

static void driving_by_hand_takes_speed_direction_and_functions(void) {
    const ApiTrainDrive body = {
        .has_speed = true,
        .speed = 20,
        .has_direction = true,
        .direction = API_DIRECTION_REVERSE,
        .has_functions = true,
        .functions = {.mask = 1u, .values = 1u},
    };
    const TrainDriveRequest drive = api_map_train_drive(&body);
    TEST_ASSERT(drive.set_speed && drive.speed == 20 && drive.functions == 1u && drive.function_mask == 1u);
    TEST_ASSERT(drive.set_direction && drive.direction == LOCONET_DIRECTION_REVERSE);
}

static const Test tests[] = {
    {.name = "the defaults come from the schema", .run = the_defaults_come_from_the_schema},
    {.name = "a config round-trips", .run = a_config_round_trips},
    {.name = "no lights function is null", .run = no_lights_function_is_null},
    {.name = "a stalled train names the zone it missed", .run = a_stalled_train_names_the_zone_it_missed},
    {.name = "the status shows the timetable", .run = the_status_shows_the_timetable},
    {.name = "manual mode has no timetable", .run = manual_mode_has_no_timetable},
    {
        .name = "driving by hand takes speed, direction and functions",
        .run = driving_by_hand_takes_speed_direction_and_functions,
    },
};

const TestSuite api_map_train_tests = {.name = "api map train", .tests = tests, .count = TEST_COUNT(tests)};
