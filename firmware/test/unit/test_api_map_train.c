/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_map_train.h"
#include "json_codec.h"
#include "test.h"
#include "train_harness.h"
#include "train_clock.h"

static const cJSON *member(const cJSON *const object, const char *const name) {
    return cJSON_GetObjectItemCaseSensitive(object, name);
}

static const char *text_of(const cJSON *const object, const char *const name) {
    return member(object, name)->valuestring;
}

static bool round_trips(const TrainConfig *const config, TrainConfig *const out) {
    cJSON *const json = json_of(&api_train_config_codec, config);
    ApiError error;
    const bool decoded = json_into(&api_train_config_codec, json, out, API_CODEC_STRICT, &error);
    cJSON_Delete(json);
    return decoded;
}

static cJSON *status_json(const Train *const train, const int64_t now_ms) {
    ApiTrainStatus status;
    api_map_train_status(train, now_ms, &status);
    return json_of(&api_train_status_codec, &status);
}

static void the_defaults_come_from_the_schema(void) {
    TrainConfig config;
    train_default_config(&config);
    TEST_ASSERT(config.train.address == 2 && config.train.speed_limit == 80 && config.train.functions_count == 1);
    TEST_ASSERT(config.train.functions[0].lights && !config.train.functions[0].momentary);
    TEST_ASSERT(config.zones_count == 2 && TRAIN_ZONE_LIMIT == 16);
    TEST_ASSERT(
        strcmp(config.zones[0].name, "Station 1") == 0 && config.zones[0].station && config.zones[0].sensor == 2
    );
    TEST_ASSERT(
        strcmp(config.zones[1].name, "Station 2") == 0 && config.zones[1].station && config.zones[1].sensor == 4
    );
    TEST_ASSERT(config.zones[0].approach_speed == 20 && config.zones[0].timeout_s == 30);
    TEST_ASSERT(config.timetable.regular_speed == 40 && config.timetable.dwell_max_s == 45);
    TEST_ASSERT(config.schedule.days[6].enabled);
    TEST_ASSERT(strcmp(config.schedule.days[0].start, "17:00") == 0);
    TEST_ASSERT(strcmp(config.schedule.days[6].stop, "21:00") == 0);
    TEST_ASSERT(strcmp(config.schedule.time_zone, "UTC0") == 0 && !config.schedule.enabled);
    TEST_ASSERT(strcmp(config.train.functions[0].label, "Lights") == 0 && train_config_valid(&config));
}

static void a_config_round_trips(void) {
    TrainConfig config;
    TrainConfig parsed;
    train_default_config(&config);
    loop_zones(&config);
    strcpy(config.schedule.days[4].stop, "02:30");
    config.schedule.days[2].enabled = false;
    config.timetable.reverse_percent = 100;
    TEST_ASSERT(round_trips(&config, &parsed));
    TEST_ASSERT(memcmp(&config, &parsed, sizeof(config)) == 0);
}

static void the_lights_are_one_of_the_functions(void) {
    TrainConfig config;
    TrainConfig parsed;
    train_default_config(&config);
    loop_zones(&config);
    config.train.functions[1] = (ApiTrainFunction){.number = 3, .label = "Bell", .momentary = true};
    config.train.functions_count = 2;
    cJSON *const json = json_of(&api_train_config_codec, &config);
    const cJSON *const functions = member(member(json, "train"), "functions");
    TEST_ASSERT(cJSON_IsTrue(member(cJSON_GetArrayItem(functions, 0), "lights")));
    TEST_ASSERT(cJSON_IsFalse(member(cJSON_GetArrayItem(functions, 1), "lights")));
    cJSON_Delete(json);
    TEST_ASSERT(round_trips(&config, &parsed) && train_lights_mask(&parsed.train) == LOCONET_FUNCTION(0));
}

static void the_functions_keep_their_rules(void) {
    TrainConfig config;
    train_default_config(&config);
    loop_zones(&config);
    config.train.functions[1] = (ApiTrainFunction){.number = 0, .label = "Bell"};
    config.train.functions_count = 2;
    TEST_ASSERT(strcmp(train_config_problem(&config), "Two functions share a number") == 0);
    config.train.functions[1].number = 1;
    config.train.functions[1].lights = true;
    TEST_ASSERT(strcmp(train_config_problem(&config), "More than one function is the lights") == 0);
    config.train.functions[0].lights = false;
    config.train.functions[1].momentary = true;
    TEST_ASSERT(strcmp(train_config_problem(&config), "The lights function is momentary") == 0);
    config.train.functions[1].lights = false;
    TEST_ASSERT(train_config_valid(&config) && train_lights_mask(&config.train) == 0);
}

static void a_stalled_train_names_the_zone_it_missed(void) {
    TrainConfig config;
    Train train;
    train_default_config(&config);
    loop_zones(&config);
    strcpy(config.zones[4].name, "Church");
    train_init(&train, &config, 1);
    train.state = TRAIN_STALLED;
    train.problem = TRAIN_PROBLEM_STALLED;
    train.problem_zone = 5;
    cJSON *const json = status_json(&train, 0);
    TEST_ASSERT(strcmp(text_of(json, "message"), "Stopped: the train didn't reach Church in time") == 0);
    TEST_ASSERT(strcmp(text_of(json, "problem"), "stalled") == 0);
    cJSON_Delete(json);
}

static void the_status_shows_the_timetable(void) {
    TrainConfig config;
    Train train;
    train_default_config(&config);
    loop_zones(&config);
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
    TEST_ASSERT(cJSON_IsNull(member(json, "day")) && cJSON_IsNull(member(member(json, "schedule"), "starts")));
    cJSON_Delete(json);
}

static void manual_mode_has_no_timetable(void) {
    TrainConfig config;
    Train train;
    train_default_config(&config);
    loop_zones(&config);
    train_init(&train, &config, 1);
    train.plan_count = 1;
    train.minute = 17 * 60 + 5;
    cJSON *const json = status_json(&train, 0);
    TEST_ASSERT(cJSON_GetArraySize(member(json, "timetable")) == 0);
    TEST_ASSERT(cJSON_GetArraySize(member(json, "zones")) == LOOP_ZONES);
    TEST_ASSERT(strcmp(text_of(json, "mode"), "manual") == 0 && strcmp(text_of(json, "time"), "17:05") == 0);
    TEST_ASSERT(strcmp(text_of(json, "day"), "monday") == 0);
    cJSON_Delete(json);
}

static Train scheduled_train(const int minute) {
    TrainConfig config;
    Train train;
    train_default_config(&config);
    loop_zones(&config);
    config.schedule.enabled = true;
    for (int day = 0; day < TRAIN_DAYS_PER_WEEK; day++) config.schedule.days[day].enabled = day == 4 || day == 6;
    strcpy(config.schedule.days[6].stop, "01:00");
    train_init(&train, &config, 1);
    train_tick(&train, 0, minute, (TrainLink){.held = false});
    return train;
}

static void the_schedule_says_when_the_train_starts(void) {
    const Train train = scheduled_train(train_clock_week_minute(1, 12 * 60));
    cJSON *const json = status_json(&train, 0);
    const cJSON *const schedule = member(json, "schedule");
    TEST_ASSERT(cJSON_IsTrue(member(schedule, "enabled")) && cJSON_IsFalse(member(schedule, "active")));
    TEST_ASSERT(strcmp(text_of(member(schedule, "starts"), "day"), "friday") == 0);
    TEST_ASSERT(strcmp(text_of(member(schedule, "starts"), "time"), "17:00") == 0);
    TEST_ASSERT(cJSON_IsNull(member(schedule, "stops")) && strcmp(text_of(json, "day"), "tuesday") == 0);
    cJSON_Delete(json);
}

static void the_schedule_says_when_the_train_stops(void) {
    const Train train = scheduled_train(train_clock_week_minute(0, 30));
    cJSON *const json = status_json(&train, 0);
    const cJSON *const schedule = member(json, "schedule");
    TEST_ASSERT(cJSON_IsTrue(member(schedule, "active")) && cJSON_IsNull(member(schedule, "starts")));
    TEST_ASSERT(strcmp(text_of(schedule, "stops"), "01:00") == 0);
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
    {.name = "the lights are one of the functions", .run = the_lights_are_one_of_the_functions},
    {.name = "the functions keep their rules", .run = the_functions_keep_their_rules},
    {.name = "a stalled train names the zone it missed", .run = a_stalled_train_names_the_zone_it_missed},
    {.name = "the status shows the timetable", .run = the_status_shows_the_timetable},
    {.name = "manual mode has no timetable", .run = manual_mode_has_no_timetable},
    {.name = "the schedule says when the train starts", .run = the_schedule_says_when_the_train_starts},
    {.name = "the schedule says when the train stops", .run = the_schedule_says_when_the_train_stops},
    {
        .name = "driving by hand takes speed, direction and functions",
        .run = driving_by_hand_takes_speed_direction_and_functions,
    },
};

const TestSuite api_map_train_tests = {.name = "api map train", .tests = tests, .count = TEST_COUNT(tests)};
