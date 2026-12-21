/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "test.h"
#include "train_saved.h"

static const char setup_2025[] =
    "{\"address\":3,\"cruise_speed\":35,\"speed_limit\":90,\"lights_function\":0,\"zones\":["
    "{\"name\":\"Depot\",\"sensor\":101,\"station\":true,\"approach_speed\":15,\"stop_delay_s\":2,"
    "\"dwell_s\":30,\"timeout_s\":40},"
    "{\"name\":\"Bridge\",\"sensor\":102,\"station\":false,\"approach_speed\":20,\"stop_delay_s\":3,"
    "\"dwell_s\":20,\"timeout_s\":25},"
    "{\"name\":\"Village\",\"sensor\":103,\"station\":true,\"approach_speed\":12,\"stop_delay_s\":4,"
    "\"dwell_s\":45,\"timeout_s\":30},"
    "{\"name\":\"Tunnel\",\"sensor\":104,\"station\":false,\"approach_speed\":20,\"stop_delay_s\":3,"
    "\"dwell_s\":20,\"timeout_s\":60}],"
    "\"functions\":[{\"number\":0,\"label\":\"Lights\",\"momentary\":false},"
    "{\"number\":2,\"label\":\"Horn\",\"momentary\":true},{\"number\":1,\"label\":\"Bell\",\"momentary\":false}],"
    "\"schedule\":{\"enabled\":true,\"start\":\"16:30\",\"end\":\"22:15\",\"time_zone\":\"CST6CDT,M3.2.0,M11.1.0\"},"
    "\"guest_mode\":true}";

static ApiError error;

static void a_2025_setup_keeps_its_zones_and_functions(void) {
    TrainConfig config;
    TEST_ASSERT(train_saved_parse(setup_2025, &config, &error));
    TEST_ASSERT(
        config.address == 3 && config.speed_limit == 90 && config.has_lights_function && config.lights_function == 0
    );
    TEST_ASSERT(config.zones_count == 4 && strcmp(config.zones[2].name, "Village") == 0);
    TEST_ASSERT(config.zones[0].station && !config.zones[1].station && config.zones[2].station);
    TEST_ASSERT(config.zones[3].sensor == 104 && config.zones[3].timeout_s == 60);
    TEST_ASSERT(config.zones[2].approach_speed == 12 && config.zones[2].stop_delay_s == 4);
    TEST_ASSERT(config.functions_count == 3 && strcmp(config.functions[1].label, "Horn") == 0);
    TEST_ASSERT(config.functions[1].number == 2 && config.functions[1].momentary);
}

static void a_2025_setup_moves_its_speed_and_schedule(void) {
    TrainConfig config;
    TEST_ASSERT(train_saved_parse(setup_2025, &config, &error));
    TEST_ASSERT(config.timetable.regular_speed == 35);
    TEST_ASSERT(config.timetable.leisurely_speed == 25 && config.timetable.dwell_min_s == 15);
    TEST_ASSERT(config.hours.enabled && strcmp(config.hours.open, "16:30") == 0);
    TEST_ASSERT(strcmp(config.hours.close, "22:15") == 0);
    TEST_ASSERT(strcmp(config.hours.time_zone, "CST6CDT,M3.2.0,M11.1.0") == 0);
}

static const char setup_2026[] = "{\"version\":2,\"address\":4,\"speed_limit\":70,\"lights_function\":null,"
                                 "\"timetable\":{\"regular_speed\":30,\"leisurely_speed\":20,\"express_speed\":50},"
                                 "\"hours\":{\"enabled\":true,\"open\":\"17:00\",\"close\":\"21:30\"},"
                                 "\"guest_mode\":true}";

static void a_version_2_setup_leaves_guest_mode_behind(void) {
    cJSON *const json = cJSON_Parse(setup_2026);
    TEST_ASSERT(train_saved_migrate(json, &error));
    TEST_ASSERT(!cJSON_HasObjectItem(json, "guest_mode") && !cJSON_HasObjectItem(json, "version"));
    cJSON_Delete(json);
}

static void a_version_2_setup_keeps_its_settings(void) {
    TrainConfig config;
    TEST_ASSERT(train_saved_parse(setup_2026, &config, &error));
    TEST_ASSERT(config.address == 4 && config.speed_limit == 70 && !config.has_lights_function);
    TEST_ASSERT(config.timetable.regular_speed == 30 && config.timetable.express_speed == 50);
    TEST_ASSERT(config.hours.enabled && strcmp(config.hours.close, "21:30") == 0);
    char *const text = train_saved_print(&config);
    TEST_ASSERT(strstr(text, "guest_mode") == NULL);
    free(text);
}

static void a_version_1_setup_reaches_the_current_shape(void) {
    TrainConfig config;
    TEST_ASSERT(
        train_saved_parse("{\"version\":1,\"address\":5,\"cruise_speed\":40,\"guest_mode\":true}", &config, &error)
    );
    TEST_ASSERT(config.address == 5 && config.timetable.regular_speed == 40);
}

static void a_value_this_firmware_does_not_know_is_ignored(void) {
    TrainConfig config;
    TEST_ASSERT(train_saved_parse("{\"version\":3,\"address\":6,\"guest_mode\":true}", &config, &error));
    TEST_ASSERT(config.address == 6);
}

static void saved_settings_carry_their_version(void) {
    TrainConfig config;
    TrainConfig read;
    train_default_config(&config);
    config.timetable.express_speed = 70;
    char *const text = train_saved_print(&config);
    TEST_ASSERT(strstr(text, "\"version\":3") != NULL);
    TEST_ASSERT(train_saved_parse(text, &read, &error));
    TEST_ASSERT(memcmp(&config, &read, sizeof(config)) == 0);
    free(text);
}

static void settings_saved_before_versions_are_read(void) {
    TrainConfig config;
    train_default_config(&config);
    char *const text = train_saved_print(&config);
    char *const version = strstr(text, ",\"version\":3");
    memmove(version, version + strlen(",\"version\":3"), strlen(version + strlen(",\"version\":3")) + 1);
    TrainConfig read;
    TEST_ASSERT(train_saved_parse(text, &read, &error));
    TEST_ASSERT(memcmp(&config, &read, sizeof(config)) == 0);
    free(text);
}

static void a_missing_value_takes_its_default(void) {
    TrainConfig config;
    TEST_ASSERT(train_saved_parse("{\"version\":3,\"address\":7}", &config, &error));
    TEST_ASSERT(config.address == 7 && config.zones_count == TRAIN_ZONE_LIMIT && config.timetable.express_speed == 60);
}

static void unreadable_settings_are_refused(void) {
    TrainConfig config;
    TEST_ASSERT(!train_saved_parse("{\"version\":4}", &config, &error));
    TEST_ASSERT(strcmp(error.message, "version 4 is unknown to this firmware") == 0);
    TEST_ASSERT(!train_saved_parse("not json", &config, &error));
    TEST_ASSERT(!train_saved_parse("{\"version\":3,\"speed_limit\":300}", &config, &error));
    TEST_ASSERT(strcmp(error.message, "speed_limit: must be at most 126") == 0);
    TEST_ASSERT(
        !train_saved_parse("{\"zones\":[{\"name\":\"A\",\"sensor\":1},{\"name\":\"B\",\"sensor\":1}]}", &config, &error)
    );
}

static const Test tests[] = {
    {.name = "a 2025 setup keeps its zones and functions", .run = a_2025_setup_keeps_its_zones_and_functions},
    {.name = "a 2025 setup moves its speed and schedule", .run = a_2025_setup_moves_its_speed_and_schedule},
    {.name = "a version 2 setup leaves guest mode behind", .run = a_version_2_setup_leaves_guest_mode_behind},
    {.name = "a version 2 setup keeps its settings", .run = a_version_2_setup_keeps_its_settings},
    {.name = "a version 1 setup reaches the current shape", .run = a_version_1_setup_reaches_the_current_shape},
    {.name = "a value this firmware does not know is ignored", .run = a_value_this_firmware_does_not_know_is_ignored},
    {.name = "saved settings carry their version", .run = saved_settings_carry_their_version},
    {.name = "settings saved before versions are read", .run = settings_saved_before_versions_are_read},
    {.name = "a missing value takes its default", .run = a_missing_value_takes_its_default},
    {.name = "unreadable settings are refused", .run = unreadable_settings_are_refused},
};

const TestSuite train_saved_tests = {.name = "train saved", .tests = tests, .count = TEST_COUNT(tests)};
