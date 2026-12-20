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
        config.address == 3
        && config.speed_limit == 90
        && config.has_lights_function
        && config.lights_function == 0
        && config.guest_mode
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

static void saved_settings_carry_their_version(void) {
    TrainConfig config;
    TrainConfig read;
    train_default_config(&config);
    config.timetable.express_speed = 70;
    char *const text = train_saved_print(&config);
    TEST_ASSERT(strstr(text, "\"version\":2") != NULL);
    TEST_ASSERT(train_saved_parse(text, &read, &error));
    TEST_ASSERT(memcmp(&config, &read, sizeof(config)) == 0);
    free(text);
}

static void settings_saved_before_versions_are_read(void) {
    TrainConfig config;
    train_default_config(&config);
    char *const text = train_saved_print(&config);
    char *const version = strstr(text, ",\"version\":2");
    memmove(version, version + strlen(",\"version\":2"), strlen(version + strlen(",\"version\":2")) + 1);
    TrainConfig read;
    TEST_ASSERT(train_saved_parse(text, &read, &error));
    TEST_ASSERT(memcmp(&config, &read, sizeof(config)) == 0);
    free(text);
}

static void a_missing_value_takes_its_default(void) {
    TrainConfig config;
    TEST_ASSERT(train_saved_parse("{\"version\":2,\"address\":7}", &config, &error));
    TEST_ASSERT(config.address == 7 && config.zones_count == TRAIN_ZONE_LIMIT && config.timetable.express_speed == 60);
}

static void unreadable_settings_are_refused(void) {
    TrainConfig config;
    TEST_ASSERT(!train_saved_parse("{\"version\":3}", &config, &error));
    TEST_ASSERT(strcmp(error.message, "version 3 is unknown to this firmware") == 0);
    TEST_ASSERT(!train_saved_parse("not json", &config, &error));
    TEST_ASSERT(!train_saved_parse("{\"version\":2,\"speed_limit\":300}", &config, &error));
    TEST_ASSERT(strcmp(error.message, "speed_limit: must be at most 126") == 0);
    TEST_ASSERT(
        !train_saved_parse("{\"zones\":[{\"name\":\"A\",\"sensor\":1},{\"name\":\"B\",\"sensor\":1}]}", &config, &error)
    );
}

static const Test tests[] = {
    {.name = "a 2025 setup keeps its zones and functions", .run = a_2025_setup_keeps_its_zones_and_functions},
    {.name = "a 2025 setup moves its speed and schedule", .run = a_2025_setup_moves_its_speed_and_schedule},
    {.name = "saved settings carry their version", .run = saved_settings_carry_their_version},
    {.name = "settings saved before versions are read", .run = settings_saved_before_versions_are_read},
    {.name = "a missing value takes its default", .run = a_missing_value_takes_its_default},
    {.name = "unreadable settings are refused", .run = unreadable_settings_are_refused},
};

const TestSuite train_saved_tests = {.name = "train saved", .tests = tests, .count = TEST_COUNT(tests)};
