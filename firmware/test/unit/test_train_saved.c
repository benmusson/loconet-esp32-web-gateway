/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "board_settings.h"
#include "test.h"
#include "train_clock.h"
#include "train_saved.h"

static ApiError error;

static void the_boards_settings_still_load(void) {
    TrainConfig config;
    TEST_ASSERT(api_codec_parse_saved(&train_saved, board_train_settings, &config, &error));
    TEST_ASSERT(config.train.address == 2 && config.train.speed_limit == 80 && train_lights_mask(&config.train) == 1u);
    TEST_ASSERT(config.zones_count == 8 && strcmp(config.zones[2].name, "Station") == 0 && config.zones[2].station);
    TEST_ASSERT(strcmp(config.schedule.time_zone, "EST5EDT,M3.2.0,M11.1.0") == 0);
    TEST_ASSERT(config.timetable.regular_speed == 40 && config.timetable.extra_laps_max == 2);
}

static void a_value_this_firmware_does_not_know_is_ignored(void) {
    TrainConfig config;
    TEST_ASSERT(api_codec_parse_saved(
        &train_saved,
        "{\"version\":4,\"train\":{\"address\":6},\"guest_mode\":true}",
        &config,
        &error
    ));
    TEST_ASSERT(config.train.address == 6);
}

static void saved_settings_carry_their_version(void) {
    TrainConfig config;
    TrainConfig read;
    train_default_config(&config);
    config.timetable.express_speed = 70;
    char *const text = api_codec_print_saved(&train_saved, &config);
    TEST_ASSERT(strstr(text, "\"version\":4") != NULL);
    TEST_ASSERT(api_codec_parse_saved(&train_saved, text, &read, &error));
    TEST_ASSERT(memcmp(&config, &read, sizeof(config)) == 0);
    free(text);
}

static void a_missing_value_takes_its_default(void) {
    TrainConfig config;
    TEST_ASSERT(api_codec_parse_saved(&train_saved, "{\"version\":4,\"train\":{\"address\":7}}", &config, &error));
    TEST_ASSERT(config.train.address == 7 && config.zones_count == 2 && config.zones[1].station);
    TEST_ASSERT(config.timetable.express_speed == 60 && config.schedule.days[5].enabled);
}

static void unreadable_settings_are_refused(void) {
    TrainConfig config;
    TEST_ASSERT(!api_codec_parse_saved(&train_saved, "{\"version\":5}", &config, &error));
    TEST_ASSERT(strcmp(error.message, "version 5 is unknown to this firmware") == 0);
    TEST_ASSERT(!api_codec_parse_saved(&train_saved, "not json", &config, &error));
    TEST_ASSERT(
        !api_codec_parse_saved(&train_saved, "{\"version\":4,\"train\":{\"speed_limit\":300}}", &config, &error)
    );
    TEST_ASSERT(strcmp(error.message, "train.speed_limit: must be at most 126") == 0);
    TEST_ASSERT(!api_codec_parse_saved(
        &train_saved,
        "{\"zones\":[{\"name\":\"A\",\"sensor\":1},{\"name\":\"B\",\"sensor\":1}]}",
        &config,
        &error
    ));
    TEST_ASSERT(strcmp(error.message, "Two zones share a sensor") == 0);
}

static const Test tests[] = {
    {.name = "the board's settings still load", .run = the_boards_settings_still_load},
    {.name = "a value this firmware does not know is ignored", .run = a_value_this_firmware_does_not_know_is_ignored},
    {.name = "saved settings carry their version", .run = saved_settings_carry_their_version},
    {.name = "a missing value takes its default", .run = a_missing_value_takes_its_default},
    {.name = "unreadable settings are refused", .run = unreadable_settings_are_refused},
};

const TestSuite train_saved_tests = {.name = "train saved", .tests = tests, .count = TEST_COUNT(tests)};
