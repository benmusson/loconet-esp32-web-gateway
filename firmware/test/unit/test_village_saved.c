/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "test.h"
#include "village_saved.h"

static ApiError error;
static VillageConfig config;
static VillageConfig read;

static ApiVillageBuilding building(const uint16_t id, const ApiVillageStyle style, const uint16_t x) {
    ApiVillageBuilding built = api_village_building_default;
    built.id = id;
    built.style = style;
    built.x = x;
    built.y = 79;
    return built;
}

static void a_full_village_comes_back_the_same(void) {
    village_default_config(&config);
    config.buildings_count = VILLAGE_BUILDING_LIMIT;
    for (size_t i = 0; i < VILLAGE_BUILDING_LIMIT; i++) {
        config.buildings[i] = building((uint16_t)(i + 1), (ApiVillageStyle)(i % API_VILLAGE_STYLE_COUNT), (uint16_t)i);
        strcpy(config.buildings[i].name, "Fezziwig's Warehouse");
        config.buildings[i].has_lights = i < 32;
        config.buildings[i].lights = api_village_lights_default;
        config.buildings[i].lights.first_led = (uint16_t)(i * 7);
    }
    config.buildings[3].mirror = true;
    config.buildings[5].lights.schedule = (ApiVillageSchedule){.has_off = true, .off = "21:00"};
    char *const text = village_saved_print(&config);
    TEST_ASSERT(strstr(text, "\"version\":2") != NULL && strlen(text) < 16000);
    TEST_ASSERT(village_saved_parse(text, &read, &error));
    free(text);
    TEST_ASSERT(read.buildings_count == VILLAGE_BUILDING_LIMIT && read.buildings[3].mirror);
    TEST_ASSERT(read.buildings[6].style == API_VILLAGE_STYLE_CHURCH && read.buildings[6].x == 6);
    TEST_ASSERT(
        read.buildings[5].lights.schedule.has_off && strcmp(read.buildings[5].lights.schedule.off, "21:00") == 0
    );
    TEST_ASSERT(!read.buildings[5].lights.schedule.has_on);
    TEST_ASSERT(read.buildings[31].has_lights && read.buildings[31].lights.first_led == 217);
    TEST_ASSERT(!read.buildings[32].has_lights && strcmp(read.buildings[40].name, "Fezziwig's Warehouse") == 0);
}

static void missing_values_take_the_defaults(void) {
    TEST_ASSERT(village_saved_parse("{\"version\":1}", &read, &error) && read.buildings_count == 0);
    TEST_ASSERT(village_saved_parse(
        "{\"buildings\":[{\"id\":7,\"style\":\"inn\",\"x\":10,\"y\":90,\"lights\":{\"first_led\":3}}]}",
        &read,
        &error
    ));
    TEST_ASSERT(read.buildings_count == 1 && read.buildings[0].name[0] == '\0' && !read.buildings[0].mirror);
    TEST_ASSERT(read.buildings[0].has_lights && read.buildings[0].lights.led_count == 7);
    TEST_ASSERT(strcmp(read.buildings[0].lights.look.effect, "Candle Multi") == 0);
    TEST_ASSERT(!read.buildings[0].lights.schedule.has_on && !read.buildings[0].lights.schedule.has_off);
}

static void unknown_or_broken_layouts_are_refused(void) {
    TEST_ASSERT(!village_saved_parse("{\"version\":3}", &read, &error) && strstr(error.message, "version 3") != NULL);
    TEST_ASSERT(!village_saved_parse("[1]", &read, &error) && !village_saved_parse("{", &read, &error));
    TEST_ASSERT(!village_saved_parse(
        "{\"buildings\":[{\"id\":1,\"style\":\"inn\",\"x\":1,\"y\":90},{\"id\":1,\"style\":\"shop\",\"x\":2,\"y\":90}]"
        "}",
        &read,
        &error
    ));
    TEST_ASSERT(strcmp(error.message, "Two buildings share an id") == 0);
}

static const Test tests[] = {
    {.name = "a full village comes back the same", .run = a_full_village_comes_back_the_same},
    {.name = "missing values take the defaults", .run = missing_values_take_the_defaults},
    {.name = "unknown or broken layouts are refused", .run = unknown_or_broken_layouts_are_refused},
};

const TestSuite village_saved_tests = {.name = "village saved", .tests = tests, .count = TEST_COUNT(tests)};
