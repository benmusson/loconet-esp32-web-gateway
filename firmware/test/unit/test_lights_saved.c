/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "lights_saved.h"
#include "board_settings.h"
#include "test.h"

static ApiError error;

static void saved_settings_come_back_the_same(void) {
    ApiLightsConfig config = api_lights_config_default;
    config.wled = (ApiLightsWled){.enabled = true, .address = "wled-village.local:8080"};
    config.has_location = true;
    config.location = (ApiLightsLocation){.name = "Rochester", .latitude = 4316, .longitude = -7761};
    config.moments.house_party.enabled = true;
    char *const text = api_codec_print_saved(&lights_saved, &config);
    TEST_ASSERT(strstr(text, "\"version\":2") != NULL);
    ApiLightsConfig read;
    TEST_ASSERT(api_codec_parse_saved(&lights_saved, text, &read, &error));
    free(text);
    TEST_ASSERT(read.wled.enabled && strcmp(read.wled.address, "wled-village.local:8080") == 0);
    TEST_ASSERT(read.has_location && read.location.latitude == 4316 && read.location.longitude == -7761);
    TEST_ASSERT(read.moments.house_party.enabled && strcmp(read.location.name, "Rochester") == 0);
}

static void missing_values_take_the_defaults(void) {
    ApiLightsConfig read;
    TEST_ASSERT(api_codec_parse_saved(&lights_saved, "{\"version\":1}", &read, &error));
    TEST_ASSERT(!read.wled.enabled && read.wled.address[0] == '\0');
    TEST_ASSERT(!read.has_location && read.moments.dusk.enabled && read.moments.dusk.gap_s == 30);
    TEST_ASSERT(strcmp(read.moments.lights_out.time, "23:00") == 0 && !read.moments.house_party.enabled);
    TEST_ASSERT(
        api_codec_parse_saved(&lights_saved, "{\"wled\":{\"enabled\":true,\"address\":\"10.0.0.5\"}}", &read, &error)
    );
    TEST_ASSERT(read.wled.enabled && strcmp(read.wled.address, "10.0.0.5") == 0);
}

static void unknown_or_broken_settings_are_refused(void) {
    ApiLightsConfig read;
    TEST_ASSERT(!api_codec_parse_saved(&lights_saved, "{\"version\":3}", &read, &error));
    TEST_ASSERT(strstr(error.message, "version 3") != NULL);
    TEST_ASSERT(
        !api_codec_parse_saved(&lights_saved, "[1]", &read, &error)
        && !api_codec_parse_saved(&lights_saved, "{", &read, &error)
    );
    TEST_ASSERT(!api_codec_parse_saved(&lights_saved, "{\"wled\":{\"enabled\":true,\"address\":\"\"}}", &read, &error));
}

static void the_boards_settings_still_load(void) {
    ApiLightsConfig read;
    TEST_ASSERT(api_codec_parse_saved(&lights_saved, board_lights_settings, &read, &error));
    TEST_ASSERT(read.wled.enabled && strcmp(read.wled.address, "wled-sim.local:5501") == 0);
    TEST_ASSERT(read.has_location && read.location.latitude == 3948 && read.location.longitude == -8446);
    TEST_ASSERT(read.moments.lights_out.enabled && read.moments.lights_out.gap_s == 45);
}

static const Test tests[] = {
    {.name = "the board's settings still load", .run = the_boards_settings_still_load},
    {.name = "saved settings come back the same", .run = saved_settings_come_back_the_same},
    {.name = "missing values take the defaults", .run = missing_values_take_the_defaults},
    {.name = "unknown or broken settings are refused", .run = unknown_or_broken_settings_are_refused},
};

const TestSuite lights_saved_tests = {.name = "lights saved", .tests = tests, .count = TEST_COUNT(tests)};
