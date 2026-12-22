/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "lights_saved.h"
#include "test.h"

static ApiError error;

static void saved_houses_come_back_the_same(void) {
    LightsConfig config;
    lights_default_config(&config);
    config.wled = (ApiLightsWled){.enabled = true, .address = "wled-village.local:8080"};
    config.houses_count = 2;
    config.houses[0] = api_lights_house_default;
    strcpy(config.houses[0].name, "Bakery");
    config.houses[1] = api_lights_house_default;
    strcpy(config.houses[1].name, "Inn");
    config.houses[1].first_led = 7;
    config.houses[1].has_building = true;
    strcpy(config.houses[1].building, "back-3");
    config.houses[1].look = (ApiLightsLook){.color = {1, 2, 3}, .color_count = 3, .brightness = 40, .effect = "Solid"};
    char *const text = lights_saved_print(&config);
    TEST_ASSERT(strstr(text, "\"version\":1") != NULL);
    LightsConfig read;
    TEST_ASSERT(lights_saved_parse(text, &read, &error));
    free(text);
    TEST_ASSERT(read.wled.enabled && strcmp(read.wled.address, "wled-village.local:8080") == 0);
    TEST_ASSERT(read.houses_count == 2 && strcmp(read.houses[0].name, "Bakery") == 0 && !read.houses[0].has_building);
    TEST_ASSERT(read.houses[0].led_count == 7 && strcmp(read.houses[0].look.effect, "Candle Multi") == 0);
    TEST_ASSERT(read.houses[1].first_led == 7 && strcmp(read.houses[1].building, "back-3") == 0);
    TEST_ASSERT(read.houses[1].look.color_count == 3 && read.houses[1].look.color[2] == 3);
}

static void missing_values_take_the_defaults(void) {
    LightsConfig read;
    TEST_ASSERT(lights_saved_parse("{\"version\":1}", &read, &error));
    TEST_ASSERT(!read.wled.enabled && read.wled.address[0] == '\0' && read.houses_count == 0);
    TEST_ASSERT(lights_saved_parse("{\"wled\":{\"enabled\":true,\"address\":\"10.0.0.5\"}}", &read, &error));
    TEST_ASSERT(read.wled.enabled && strcmp(read.wled.address, "10.0.0.5") == 0);
}

static void unknown_or_broken_settings_are_refused(void) {
    LightsConfig read;
    TEST_ASSERT(!lights_saved_parse("{\"version\":2}", &read, &error));
    TEST_ASSERT(strstr(error.message, "version 2") != NULL);
    TEST_ASSERT(!lights_saved_parse("[1]", &read, &error) && !lights_saved_parse("{", &read, &error));
    TEST_ASSERT(!lights_saved_parse("{\"wled\":{\"enabled\":true,\"address\":\"\"}}", &read, &error));
}

static const Test tests[] = {
    {.name = "saved houses come back the same", .run = saved_houses_come_back_the_same},
    {.name = "missing values take the defaults", .run = missing_values_take_the_defaults},
    {.name = "unknown or broken settings are refused", .run = unknown_or_broken_settings_are_refused},
};

const TestSuite lights_saved_tests = {.name = "lights saved", .tests = tests, .count = TEST_COUNT(tests)};
