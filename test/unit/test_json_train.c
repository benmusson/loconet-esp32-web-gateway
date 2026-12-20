/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "json_train.h"
#include "test.h"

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

static void the_default_config_round_trips(void) {
    TrainConfig config;
    TrainConfig parsed;
    train_default_config(&config);
    config.zones[2].station = true;
    config.schedule.end_minute = 2 * 60 + 30;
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
    TrainConfig config;
    train_default_config(&config);
    cJSON *const json = json_train_config(&config);
    cJSON *const schedule = cJSON_GetObjectItemCaseSensitive(json, "schedule");
    cJSON_ReplaceItemInObjectCaseSensitive(schedule, "start", cJSON_CreateString("24:00"));
    TEST_ASSERT(!json_parse_train_config(json, &config));
    cJSON_ReplaceItemInObjectCaseSensitive(schedule, "start", cJSON_CreateString("7:00"));
    TEST_ASSERT(!json_parse_train_config(json, &config));
    cJSON_Delete(json);
}

static void zones_must_be_one_to_eight(void) {
    TrainConfig config;
    TEST_ASSERT(!config_parses(
        "{\"address\":2,\"cruise_speed\":40,\"speed_limit\":80,\"lights_function\":0,\"zones\":[],"
        "\"functions\":[],\"schedule\":{\"enabled\":false,\"start\":\"17:00\",\"end\":\"21:00\","
        "\"time_zone\":\"UTC0\"},\"guest_mode\":false}",
        &config
    ));
}

static void a_stalled_train_names_the_zone_it_missed(void) {
    TrainConfig config;
    Train train;
    train_default_config(&config);
    strcpy(config.zones[4].name, "Church");
    train_init(&train, &config);
    train.state = TRAIN_STALLED;
    train.message = TRAIN_MESSAGE_STALLED;
    train.message_zone = 5;
    cJSON *const json = json_train_status(&train, 0);
    const char *const message = cJSON_GetObjectItemCaseSensitive(json, "message")->valuestring;
    TEST_ASSERT(strcmp(message, "Stopped: the train didn't reach Church in time") == 0);
    cJSON_Delete(json);
}

static void driving_by_hand_takes_speed_and_functions_only(void) {
    TrainDriveRequest drive;
    cJSON *body = cJSON_Parse("{\"speed\":20,\"functions\":{\"0\":true}}");
    TEST_ASSERT(json_parse_train_drive(body, &drive) && drive.set_speed && drive.speed == 20 && drive.functions == 1);
    cJSON_Delete(body);
    body = cJSON_Parse("{\"direction\":\"reverse\"}");
    TEST_ASSERT(!json_parse_train_drive(body, &drive));
    cJSON_Delete(body);
}

static const Test tests[] = {
    {"the default config round-trips", the_default_config_round_trips},
    {"no lights function is null", no_lights_function_is_null},
    {"a bad clock time is rejected", a_bad_clock_time_is_rejected},
    {"zones must be one to eight", zones_must_be_one_to_eight},
    {"a stalled train names the zone it missed", a_stalled_train_names_the_zone_it_missed},
    {"driving by hand takes speed and functions only", driving_by_hand_takes_speed_and_functions_only},
};

const TestSuite json_train_tests = {"json train", tests, TEST_COUNT(tests)};
