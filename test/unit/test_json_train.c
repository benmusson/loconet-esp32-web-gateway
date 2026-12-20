/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "json_train.h"
#include "test.h"

static const char old_saved_config[] =
    "{\"address\":2,\"cruise_speed\":40,\"speed_limit\":80,\"lights_function\":0,"
    "\"zones\":[{\"name\":\"Zone 1\",\"sensor\":1,\"station\":true,\"approach_speed\":20,\"stop_delay_s\":3,"
    "\"dwell_s\":20,\"timeout_s\":30}],\"functions\":[],"
    "\"schedule\":{\"enabled\":false,\"start\":\"17:00\",\"end\":\"21:00\",\"time_zone\":\"UTC0\"},"
    "\"guest_mode\":false}";

static bool config_parses(const char *const text, TrainConfig *const out) {
    cJSON *const body = cJSON_Parse(text);
    const bool parsed = json_parse_train_config(body, out);
    cJSON_Delete(body);
    return parsed;
}

static bool round_trips(const TrainConfig *const config, TrainConfig *const out) {
    cJSON *const json = json_train_config(config);
    const bool parsed = json_parse_train_config(json, out);
    cJSON_Delete(json);
    return parsed;
}

static bool parses_with(const char *const object, const char *const name, cJSON *const value) {
    TrainConfig config;
    train_default_config(&config);
    cJSON *const json = json_train_config(&config);
    cJSON *const parent = object ? cJSON_GetObjectItemCaseSensitive(json, object) : json;
    cJSON_ReplaceItemInObjectCaseSensitive(parent, name, value);
    const bool parsed = json_parse_train_config(json, &config);
    cJSON_Delete(json);
    return parsed;
}

static const char *text_of(const cJSON *const object, const char *const name) {
    return cJSON_GetObjectItemCaseSensitive(object, name)->valuestring;
}

static void the_default_config_round_trips(void) {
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
    cJSON *const json = json_train_config(&config);
    TEST_ASSERT(cJSON_IsNull(cJSON_GetObjectItemCaseSensitive(json, "lights_function")));
    TEST_ASSERT(json_parse_train_config(json, &parsed) && parsed.lights_function == TRAIN_NO_FUNCTION);
    cJSON_Delete(json);
}

static void a_bad_clock_time_is_rejected(void) {
    TEST_ASSERT(!parses_with("hours", "open", cJSON_CreateString("24:00")));
    TEST_ASSERT(!parses_with("hours", "close", cJSON_CreateString("7:00")));
    TEST_ASSERT(parses_with("hours", "close", cJSON_CreateString("01:30")));
}

static void timetable_values_are_checked(void) {
    TEST_ASSERT(!parses_with("timetable", "dwell_min_s", cJSON_CreateNumber(50)));
    TEST_ASSERT(!parses_with("timetable", "extra_laps_max", cJSON_CreateNumber(4)));
    TEST_ASSERT(!parses_with("timetable", "extra_laps_max", cJSON_CreateNumber(0)));
    TEST_ASSERT(!parses_with("timetable", "pace_percent", cJSON_CreateNumber(101)));
    TEST_ASSERT(!parses_with("timetable", "express_speed", cJSON_CreateNumber(127)));
    TEST_ASSERT(parses_with("timetable", "extra_laps_max", cJSON_CreateNumber(3)));
}

static void zones_must_be_one_to_eight(void) {
    TEST_ASSERT(!parses_with(NULL, "zones", cJSON_CreateArray()));
}

static void an_old_saved_config_is_rejected(void) {
    TrainConfig config;
    TEST_ASSERT(!config_parses(old_saved_config, &config));
    TEST_ASSERT(!config_parses("not json", &config));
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
    cJSON *const json = json_train_status(&train, 0);
    TEST_ASSERT(strcmp(text_of(json, "message"), "Stopped: the train didn't reach Church in time") == 0);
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
    cJSON *const json = json_train_status(&train, 4000);
    const cJSON *const first = cJSON_GetArrayItem(cJSON_GetObjectItemCaseSensitive(json, "timetable"), 0);
    TEST_ASSERT(strcmp(text_of(json, "state"), "boarding") == 0 && strcmp(text_of(json, "mode"), "timetable") == 0);
    TEST_ASSERT(strcmp(text_of(json, "direction"), "reverse") == 0);
    TEST_ASSERT(cJSON_GetObjectItemCaseSensitive(json, "next_zone")->valueint == 1);
    TEST_ASSERT(cJSON_GetObjectItemCaseSensitive(json, "trips")->valueint == 3);
    TEST_ASSERT(strcmp(text_of(first, "pace"), "express") == 0);
    TEST_ASSERT(cJSON_GetObjectItemCaseSensitive(first, "departs_in_ms")->valueint == 5000);
    TEST_ASSERT(cJSON_IsNull(cJSON_GetObjectItemCaseSensitive(first, "arrives_in_ms")));
    TEST_ASSERT(cJSON_GetObjectItemCaseSensitive(json, "show") == NULL);
    cJSON_Delete(json);
}

static void manual_mode_has_no_timetable(void) {
    TrainConfig config;
    Train train;
    train_default_config(&config);
    train_init(&train, &config, 1);
    train.plan_count = 1;
    cJSON *const json = json_train_status(&train, 0);
    TEST_ASSERT(cJSON_GetArraySize(cJSON_GetObjectItemCaseSensitive(json, "timetable")) == 0);
    TEST_ASSERT(strcmp(text_of(json, "mode"), "manual") == 0);
    cJSON_Delete(json);
}

static void driving_by_hand_takes_speed_direction_and_functions(void) {
    TrainDriveRequest drive;
    cJSON *body = cJSON_Parse("{\"speed\":20,\"direction\":\"reverse\",\"functions\":{\"0\":true}}");
    TEST_ASSERT(json_parse_train_drive(body, &drive) && drive.set_speed && drive.speed == 20 && drive.functions == 1);
    TEST_ASSERT(drive.set_direction && drive.direction == LOCONET_DIRECTION_REVERSE);
    cJSON_Delete(body);
    body = cJSON_Parse("{\"direction\":\"sideways\"}");
    TEST_ASSERT(!json_parse_train_drive(body, &drive));
    cJSON_Delete(body);
    body = cJSON_Parse("{\"emergency_stop\":true}");
    TEST_ASSERT(!json_parse_train_drive(body, &drive));
    cJSON_Delete(body);
}

static const Test tests[] = {
    {"the default config round-trips", the_default_config_round_trips},
    {"no lights function is null", no_lights_function_is_null},
    {"a bad clock time is rejected", a_bad_clock_time_is_rejected},
    {"timetable values are checked", timetable_values_are_checked},
    {"zones must be one to eight", zones_must_be_one_to_eight},
    {"an old saved config is rejected", an_old_saved_config_is_rejected},
    {"a stalled train names the zone it missed", a_stalled_train_names_the_zone_it_missed},
    {"the status shows the timetable", the_status_shows_the_timetable},
    {"manual mode has no timetable", manual_mode_has_no_timetable},
    {"driving by hand takes speed, direction and functions", driving_by_hand_takes_speed_direction_and_functions},
};

const TestSuite json_train_tests = {"json train", tests, TEST_COUNT(tests)};
