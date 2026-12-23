/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_types.h"
#include "json_codec.h"
#include "test.h"

#define LONG_PASSWORD "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

static ApiError error;

static bool decode_drive(const char *const text, ApiDriveThrottleBody *const out) {
    cJSON *const json = cJSON_Parse(text);
    const bool decoded = json_into(&api_drive_throttle_body_codec, json, out, API_CODEC_STRICT, &error);
    cJSON_Delete(json);
    return decoded;
}

static bool drive_rejected(const char *const text, const char *const message) {
    ApiDriveThrottleBody body;
    return !decode_drive(text, &body) && strcmp(error.message, message) == 0;
}

static bool decode_config(const char *const text, const ApiCodecMode mode, ApiTrainConfig *const out) {
    cJSON *const json = cJSON_Parse(text);
    const bool decoded = mode == API_CODEC_LENIENT
                           ? json_into(&api_train_config_codec, json, out, API_CODEC_LENIENT, &error)
                           : json_into(&api_train_config_codec, json, out, API_CODEC_STRICT, &error);
    cJSON_Delete(json);
    return decoded;
}

static bool config_rejected(const char *const object, const char *const name, cJSON *const value) {
    cJSON *const json = json_of(&api_train_config_codec, &api_train_config_default);
    cJSON *const parent = object ? cJSON_GetObjectItemCaseSensitive(json, object) : json;
    cJSON_ReplaceItemInObjectCaseSensitive(parent, name, value);
    ApiTrainConfig config;
    const bool decoded = json_into(&api_train_config_codec, json, &config, API_CODEC_STRICT, &error);
    cJSON_Delete(json);
    return !decoded;
}

static bool day_rejected(const char *const name, cJSON *const value) {
    cJSON *const json = json_of(&api_train_config_codec, &api_train_config_default);
    cJSON *const schedule = cJSON_GetObjectItemCaseSensitive(json, "schedule");
    cJSON *const day = cJSON_GetArrayItem(cJSON_GetObjectItemCaseSensitive(schedule, "days"), 2);
    cJSON_ReplaceItemInObjectCaseSensitive(day, name, value);
    ApiTrainConfig config;
    const bool decoded = json_into(&api_train_config_codec, json, &config, API_CODEC_STRICT, &error);
    cJSON_Delete(json);
    return !decoded;
}

static bool time_settings_rejected(const char *const text) {
    cJSON *const json = cJSON_Parse(text);
    ApiTimeSettings body;
    const bool decoded = json_into(&api_time_settings_codec, json, &body, API_CODEC_STRICT, &error);
    cJSON_Delete(json);
    return !decoded;
}

static bool network_rejected(const char *const text, const char *const message) {
    cJSON *const json = cJSON_Parse(text);
    ApiSetNetworkBody body;
    const bool decoded = json_into(&api_set_network_body_codec, json, &body, API_CODEC_STRICT, &error);
    cJSON_Delete(json);
    return !decoded && strcmp(error.message, message) == 0;
}

static void a_drive_request_sets_only_what_it_names(void) {
    ApiDriveThrottleBody body;
    TEST_ASSERT(decode_drive("{\"speed\":40,\"functions\":{\"0\":true,\"28\":false}}", &body));
    TEST_ASSERT(body.has_speed && body.speed == 40 && !body.has_direction && !body.has_emergency_stop);
    TEST_ASSERT(body.has_functions && body.functions.mask == ((1u << 0) | (1u << 28)));
    TEST_ASSERT(body.functions.values == 1u);
}

static void a_drive_request_names_the_value_it_rejects(void) {
    TEST_ASSERT(drive_rejected("{\"speed\":127}", "speed: must be at most 126"));
    TEST_ASSERT(drive_rejected("{\"speed\":1.5}", "speed: must be an integer"));
    TEST_ASSERT(drive_rejected("{\"direction\":\"up\"}", "direction: must be forward or reverse"));
    TEST_ASSERT(drive_rejected("{\"emergency_stop\":false}", "emergency_stop: must be true"));
    TEST_ASSERT(drive_rejected("{\"functions\":{\"29\":true}}", "functions: \"29\" is not a number from 0 to 28"));
    TEST_ASSERT(drive_rejected("{\"functions\":{\"01\":true}}", "functions: \"01\" is not a number from 0 to 28"));
    TEST_ASSERT(drive_rejected("{\"functions\":{\"-1\":true}}", "functions: \"-1\" is not a number from 0 to 28"));
    TEST_ASSERT(drive_rejected("{\"functions\":{\"3\":1}}", "functions.3: must be true or false"));
    TEST_ASSERT(drive_rejected("[]", "body: must be an object"));
}

static void a_required_field_must_be_there(void) {
    cJSON *json = cJSON_Parse("{\"address\":9999,\"steal\":true}");
    ApiAcquireThrottleBody body;
    TEST_ASSERT(
        json_into(&api_acquire_throttle_body_codec, json, &body, API_CODEC_STRICT, &error) && body.address == 9999
    );
    TEST_ASSERT(body.has_steal && body.steal);
    cJSON_Delete(json);
    json = cJSON_Parse("{\"steal\":true}");
    TEST_ASSERT(!json_into(&api_acquire_throttle_body_codec, json, &body, API_CODEC_STRICT, &error));
    TEST_ASSERT(strcmp(error.message, "address: is required") == 0);
    cJSON_Delete(json);
}

static void an_enum_lists_its_values(void) {
    cJSON *const json = cJSON_Parse("{\"state\":\"unknown\"}");
    ApiSetPowerBody body;
    TEST_ASSERT(!json_into(&api_set_power_body_codec, json, &body, API_CODEC_STRICT, &error));
    TEST_ASSERT(strcmp(error.message, "state: must be on, off or emergency_stop") == 0);
    cJSON_Delete(json);
}

static void a_nested_error_names_its_path(void) {
    cJSON *const json = json_of(&api_train_config_codec, &api_train_config_default);
    cJSON *const zone = cJSON_GetArrayItem(cJSON_GetObjectItemCaseSensitive(json, "zones"), 1);
    cJSON_ReplaceItemInObjectCaseSensitive(zone, "name", cJSON_CreateString(""));
    ApiTrainConfig config;
    TEST_ASSERT(!json_into(&api_train_config_codec, json, &config, API_CODEC_STRICT, &error));
    TEST_ASSERT(strcmp(error.message, "zones[1].name: must not be empty") == 0);
    cJSON_Delete(json);
}

static void config_values_are_checked(void) {
    TEST_ASSERT(day_rejected("start", cJSON_CreateString("24:00")));
    TEST_ASSERT(strcmp(error.message, "schedule.days[2].start: must be a time as HH:MM") == 0);
    TEST_ASSERT(day_rejected("stop", cJSON_CreateString("7:00")));
    TEST_ASSERT(config_rejected("schedule", "days", cJSON_CreateArray()));
    TEST_ASSERT(config_rejected("timetable", "extra_laps_max", cJSON_CreateNumber(4)));
    TEST_ASSERT(strcmp(error.message, "timetable.extra_laps_max: must be at most 3") == 0);
    TEST_ASSERT(config_rejected("timetable", "extra_laps_max", cJSON_CreateNumber(0)));
    TEST_ASSERT(config_rejected(NULL, "zones", cJSON_CreateArray()));
    TEST_ASSERT(strcmp(error.message, "zones: must not be empty") == 0);
    TEST_ASSERT(!day_rejected("stop", cJSON_CreateString("01:30")));
}

static void time_settings_are_checked(void) {
    TEST_ASSERT(!time_settings_rejected("{\"network\":true,\"server\":\"time.Example-1.org\"}"));
    TEST_ASSERT(time_settings_rejected("{\"network\":true,\"server\":\"pool.ntp.org/x\"}"));
    TEST_ASSERT(strcmp(error.message, "server: must be letters, digits, . and -") == 0);
    TEST_ASSERT(time_settings_rejected("{\"network\":false,\"server\":\"\"}"));
}

static void network_settings_are_checked(void) {
    TEST_ASSERT(network_rejected("{\"ssid\":\"\"}", "ssid: must not be empty"));
    TEST_ASSERT(network_rejected(
        "{\"ssid\":\"layout\",\"hostname\":\"Train\"}",
        "hostname: must be lowercase letters, digits and -, not starting with -"
    ));
    TEST_ASSERT(network_rejected(
        "{\"ssid\":\"layout\",\"password\":\"" LONG_PASSWORD "\"}",
        "password: must be at most 64 characters"
    ));
    TEST_ASSERT(!network_rejected("{\"ssid\":\"layout\",\"hostname\":\"loconet-gw\"}", ""));
}

static void lenient_decoding_keeps_defaults(void) {
    ApiTrainConfig config;
    TEST_ASSERT(!decode_config("{\"train\":{\"address\":3}}", API_CODEC_STRICT, &config));
    TEST_ASSERT(strcmp(error.message, "train.speed_limit: is required") == 0);
    TEST_ASSERT(
        decode_config("{\"train\":{\"address\":3},\"timetable\":{\"regular_speed\":35}}", API_CODEC_LENIENT, &config)
    );
    TEST_ASSERT(config.train.address == 3 && config.train.speed_limit == 80 && config.zones_count == 2);
    TEST_ASSERT(config.timetable.regular_speed == 35 && config.timetable.express_speed == 60);
    TEST_ASSERT(strcmp(config.schedule.days[4].start, "17:00") == 0 && config.train.functions[0].lights);
}

static void lenient_decoding_still_needs_values_without_defaults(void) {
    ApiTrainConfig config;
    TEST_ASSERT(!decode_config("{\"zones\":[{\"sensor\":3}]}", API_CODEC_LENIENT, &config));
    TEST_ASSERT(strcmp(error.message, "zones[0].name: is required") == 0);
    TEST_ASSERT(decode_config("{\"zones\":[{\"name\":\"Yard\",\"sensor\":3}]}", API_CODEC_LENIENT, &config));
    TEST_ASSERT(config.zones_count == 1 && config.zones[0].timeout_s == 30 && !config.zones[0].station);
}

static void a_path_parameter_is_a_bounded_integer(void) {
    int64_t value;
    TEST_ASSERT(api_codec_path_integer("/api/slots/12?x=1", "slot", 1, 127, &value, &error) && value == 12);
    TEST_ASSERT(!api_codec_path_integer("/api/slots/0", "slot", 1, 127, &value, &error));
    TEST_ASSERT(strcmp(error.message, "slot: must be at least 1") == 0);
    TEST_ASSERT(!api_codec_path_integer("/api/slots/x", "slot", 1, 127, &value, &error));
    TEST_ASSERT(strcmp(error.message, "slot: must be an integer") == 0);
    TEST_ASSERT(!api_codec_path_integer("/api/slots/", "slot", 1, 127, &value, &error));
}

static void null_and_missing_values_encode_as_the_schema_says(void) {
    const ApiThrottle throttle = {.address = 3, .has_slot = false, .has_error = true};
    cJSON *const json = json_of(&api_throttle_codec, &throttle);
    TEST_ASSERT(cJSON_IsNull(cJSON_GetObjectItemCaseSensitive(json, "slot")));
    TEST_ASSERT(strcmp(cJSON_GetObjectItemCaseSensitive(json, "error")->valuestring, "no_free_slot") == 0);
    TEST_ASSERT(cJSON_GetArraySize(cJSON_GetObjectItemCaseSensitive(json, "functions")) == 29);
    cJSON_Delete(json);
}

static const Test tests[] = {
    {.name = "a drive request sets only what it names", .run = a_drive_request_sets_only_what_it_names},
    {.name = "a drive request names the value it rejects", .run = a_drive_request_names_the_value_it_rejects},
    {.name = "a required field must be there", .run = a_required_field_must_be_there},
    {.name = "an enum lists its values", .run = an_enum_lists_its_values},
    {.name = "a nested error names its path", .run = a_nested_error_names_its_path},
    {.name = "config values are checked", .run = config_values_are_checked},
    {.name = "network settings are checked", .run = network_settings_are_checked},
    {.name = "time settings are checked", .run = time_settings_are_checked},
    {.name = "lenient decoding keeps defaults", .run = lenient_decoding_keeps_defaults},
    {
        .name = "lenient decoding still needs values without defaults",
        .run = lenient_decoding_still_needs_values_without_defaults,
    },
    {.name = "a path parameter is a bounded integer", .run = a_path_parameter_is_a_bounded_integer},
    {
        .name = "null and missing values encode as the schema says",
        .run = null_and_missing_values_encode_as_the_schema_says,
    },
};

const TestSuite api_codec_tests = {.name = "api codec", .tests = tests, .count = TEST_COUNT(tests)};
