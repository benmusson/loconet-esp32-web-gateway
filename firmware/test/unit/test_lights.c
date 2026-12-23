/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "lights.h"
#include "test.h"
#include "wled_effects.h"

static const ApiLightsBoard board = {.version = "0.14.0", .led_count = 224, .segment_limit = 32};

static Lights lights;
static char message[LIGHTS_MESSAGE_LIMIT + 1];
static ApiCodecWriter writer;

static LightsHouse house(const uint16_t building, const uint16_t first_led) {
    LightsHouse built = {.building = building, .lights = api_village_lights_default};
    built.lights.first_led = first_led;
    return built;
}

static LightsConfig village(const uint8_t count) {
    LightsConfig config = {.settings = {.wled = {.enabled = true, .address = "wled.local"}}, .houses_count = count};
    for (uint8_t i = 0; i < count; i++) config.houses[i] = house((uint16_t)(i + 1), (uint16_t)(i * 7));
    return config;
}

static void connect(const uint8_t count) {
    const LightsConfig config = village(count);
    lights_init(&lights, &config, 1);
    lights_effects_parse(wled_effects_0_14, &lights.effects);
    lights_connected(&lights, &board);
}

static size_t next(const int64_t now_ms) {
    return lights_next_message(&lights, now_ms, &writer, message, sizeof(message));
}

static void drain(void) {
    while (next(0) > 0) continue;
}

static void the_effect_list_reads_wled_0_14(void) {
    LightsEffects effects;
    TEST_ASSERT(lights_effects_parse(wled_effects_0_14, &effects));
    TEST_ASSERT(effects.count == 187);
    TEST_ASSERT(lights_effect_id(&effects, "Candle Multi") == 102);
    TEST_ASSERT(lights_effect_id(&effects, "Solid") == 0 && lights_effect_id(&effects, "Blink") == 1);
    TEST_ASSERT(lights_effect_id(&effects, "Akemi") == 186);
    TEST_ASSERT(lights_effect_id(&effects, "Nothing") == LIGHTS_EFFECT_NONE);
}

static void the_effect_list_leaves_out_placeholders(void) {
    LightsEffects effects;
    TEST_ASSERT(lights_effects_parse(" [\"Solid\", \"RSVD\",\"-\",\"Say \\\"hi\\\"\"] ", &effects));
    TEST_ASSERT(effects.count == 4);
    LightsEffectCursor cursor = {.offset = 0, .id = 0};
    ApiLightsEffect effect;
    TEST_ASSERT(lights_effects_next(&effects, &cursor, &effect) && effect.id == 0);
    TEST_ASSERT(lights_effects_next(&effects, &cursor, &effect) && effect.id == 3);
    TEST_ASSERT(strcmp(effect.name, "Say \"hi\"") == 0);
    TEST_ASSERT(!lights_effects_next(&effects, &cursor, &effect));
    TEST_ASSERT(!lights_effects_parse("{\"Solid\"}", &effects) && !lights_effects_parse("[\"Solid", &effects));
}

static void an_effect_name_decodes_its_escapes_and_is_cut_whole(void) {
    LightsEffects effects;
    TEST_ASSERT(lights_effects_parse(
        "[\"Caf\\u00e9 \\ud83c\\udf84\", "
        "\"\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u"
        "00e9\\u00e9\"]",
        &effects
    ));
    TEST_ASSERT(effects.count == 2 && lights_effect_id(&effects, "Caf\xc3\xa9 \xf0\x9f\x8e\x84") == 0);
    LightsEffectCursor cursor = {.offset = 0, .id = 0};
    ApiLightsEffect effect;
    TEST_ASSERT(lights_effects_next(&effects, &cursor, &effect) && lights_effects_next(&effects, &cursor, &effect));
    TEST_ASSERT(effect.id == 1 && strlen(effect.name) % 2 == 0 && strlen(effect.name) < sizeof(effect.name));
}

static void the_board_reads_from_its_info(void) {
    ApiLightsBoard read;
    TEST_ASSERT(lights_board_parse("{\"ver\":\"0.14.0\",\"leds\":{\"count\":224,\"maxseg\":32,\"rgbw\":true}}", &read));
    TEST_ASSERT(strcmp(read.version, "0.14.0") == 0 && read.led_count == 224 && read.segment_limit == 32);
    TEST_ASSERT(!lights_board_parse("{\"leds\":{}}", &read) && !lights_board_parse("nope", &read));
}

static void a_configuration_is_checked(void) {
    LightsConfig config = village(3);
    TEST_ASSERT(lights_config_problem(&config, &board) == NULL);
    config.houses[1].lights.first_led = 10;
    TEST_ASSERT(strcmp(lights_config_problem(&config, NULL), "Two houses share LEDs") == 0);
    config.houses[1].lights.first_led = 220;
    TEST_ASSERT(lights_config_problem(&config, NULL) == NULL);
    TEST_ASSERT(strcmp(lights_config_problem(&config, &board), "A house goes past the board's last LED") == 0);
    config = village(32);
    const ApiLightsBoard small = {.led_count = 400, .segment_limit = 16};
    TEST_ASSERT(strcmp(lights_config_problem(&config, &small), "More houses than the board has segments") == 0);
    config.settings.wled.address[0] = '\0';
    TEST_ASSERT(strcmp(lights_config_problem(&config, NULL), "Enter the board’s address") == 0);
    config.settings.wled.enabled = false;
    TEST_ASSERT(lights_config_problem(&config, NULL) == NULL);
}

static void connecting_sets_up_each_house_then_clears_the_rest(void) {
    connect(2);
    const size_t length = next(0);
    const char *const expected =
        "{\"on\":true,\"tt\":10,\"seg\":["
        "{\"id\":0,\"start\":0,\"stop\":7,\"grp\":1,\"spc\":0,\"of\":0,\"on\":true,\"bri\":192,"
        "\"col\":[[255,146,39,0]],\"fx\":102,\"sx\":128,\"ix\":128},"
        "{\"id\":1,\"start\":7,\"stop\":14,\"grp\":1,\"spc\":0,\"of\":0,\"on\":true,\"bri\":192,"
        "\"col\":[[255,146,39,0]],\"fx\":102,\"sx\":128,\"ix\":128},"
        "{\"id\":31,\"stop\":0},{\"id\":30,\"stop\":0}";
    TEST_ASSERT(length == strlen(message) && strncmp(message, expected, strlen(expected)) == 0);
    TEST_ASSERT(strstr(message, "{\"id\":2,\"stop\":0}]}") != NULL);
    TEST_ASSERT(next(0) == 0);
}

static void a_long_setup_is_split_into_messages_that_fit(void) {
    connect(32);
    int messages = 0;
    int items = 0;
    for (size_t length = next(0); length > 0; length = next(0)) {
        TEST_ASSERT(length <= LIGHTS_MESSAGE_LIMIT && strcmp(message + length - 2, "]}") == 0);
        for (const char *at = strstr(message, "{\"id\":"); at; at = strstr(at + 1, "{\"id\":")) items++;
        messages++;
    }
    TEST_ASSERT(messages == 3 && items == 32);
}

static void changes_wait_and_merge_into_one_message(void) {
    connect(3);
    drain();
    lights_switch_house(&lights, 2, false);
    lights_switch_house(&lights, 3, false);
    lights_switch_house(&lights, 3, true);
    TEST_ASSERT(next(0) > 0);
    TEST_ASSERT(
        strcmp(message, "{\"on\":true,\"tt\":10,\"seg\":[{\"id\":1,\"on\":false},{\"id\":2,\"on\":true}]}") == 0
    );
    TEST_ASSERT(next(0) == 0);
}

static void the_village_switch_turns_every_house(void) {
    connect(2);
    drain();
    lights_switch(&lights, false);
    next(0);
    TEST_ASSERT(
        strcmp(message, "{\"on\":true,\"tt\":10,\"seg\":[{\"id\":0,\"on\":false},{\"id\":1,\"on\":false}]}") == 0
    );
    lights_switch_house(&lights, 1, false);
    lights_switch(&lights, true);
    next(0);
    TEST_ASSERT(
        strcmp(message, "{\"on\":true,\"tt\":10,\"seg\":[{\"id\":0,\"on\":false},{\"id\":1,\"on\":true}]}") == 0
    );
    ApiLightsStatus status;
    lights_status(&lights, &status);
    TEST_ASSERT(status.on && status.houses_count == 2 && !status.houses[0].on && status.houses[1].on);
    TEST_ASSERT(status.houses[0].building == 1 && status.houses[1].building == 2);
    TEST_ASSERT(status.connected && status.has_board && status.board.led_count == 224);
}

static void find_flashes_a_house_and_puts_it_back(void) {
    connect(2);
    drain();
    lights_switch_house(&lights, 2, false);
    drain();
    TEST_ASSERT(lights_find(&lights, 2, 1000) == LIGHTS_HOUSE_STARTED);
    next(1000);
    TEST_ASSERT(
        strcmp(
            message,
            "{\"on\":true,\"tt\":10,\"seg\":[{\"id\":1,\"on\":true,\"bri\":255,\"col\":[[255,255,255,255]],"
            "\"fx\":1,\"sx\":255,\"ix\":128}]}"
        )
        == 0
    );
    TEST_ASSERT(next(3999) == 0);
    next(4000);
    TEST_ASSERT(
        strcmp(
            message,
            "{\"on\":true,\"tt\":10,\"seg\":[{\"id\":1,\"on\":false,\"bri\":192,\"col\":[[255,146,39,0]],"
            "\"fx\":102,\"sx\":128,\"ix\":128}]}"
        )
        == 0
    );
    TEST_ASSERT(lights_find(&lights, 3, 0) == LIGHTS_HOUSE_MISSING);
}

static void nothing_is_sent_while_disconnected(void) {
    connect(2);
    lights_disconnected(&lights);
    lights_switch_house(&lights, 1, false);
    TEST_ASSERT(next(0) == 0 && lights_find(&lights, 1, 0) == LIGHTS_HOUSE_NOT_CONNECTED);
    ApiLightsStatus status;
    lights_status(&lights, &status);
    TEST_ASSERT(!status.connected && !status.has_board && !status.houses[0].on);
}

static void a_new_configuration_keeps_switches_by_building(void) {
    connect(2);
    lights_switch_house(&lights, 2, false);
    LightsConfig config = village(3);
    config.houses[0].building = 9;
    lights_configure(&lights, &config);
    TEST_ASSERT(lights.house_on[0] && !lights.house_on[1] && lights.house_on[2]);
    TEST_ASSERT(!lights_switch_house(&lights, 1, true) && lights_switch_house(&lights, 9, false));
    TEST_ASSERT(next(0) > 0 && strstr(message, "{\"id\":2,\"start\":14,\"stop\":21") != NULL);
    TEST_ASSERT(strstr(message, "{\"id\":3,\"stop\":0}") != NULL);
}

static void a_look_can_be_rgb_with_an_unknown_effect(void) {
    LightsConfig config = village(1);
    config.houses[0].lights.look =
        (ApiLightsLook){.color = {10, 20, 30}, .color_count = 3, .brightness = 9, .effect = "Odd"};
    lights_init(&lights, &config, 1);
    lights_connected(&lights, &(ApiLightsBoard){.led_count = 7, .segment_limit = 1});
    next(0);
    TEST_ASSERT(strstr(message, "\"bri\":9,\"col\":[[10,20,30]],\"fx\":0,") != NULL);
}

static ApiVillageBuilding lit_building(const uint16_t id, const uint16_t first_led) {
    ApiVillageBuilding building = api_village_building_default;
    building.id = id;
    building.has_lights = true;
    building.lights = api_village_lights_default;
    building.lights.first_led = first_led;
    return building;
}

static void lit_buildings_become_houses_by_first_led(void) {
    static ApiVillageConfig layout;
    layout = (ApiVillageConfig){.buildings_count = 3};
    layout.buildings[0] = lit_building(4, 30);
    layout.buildings[1] = api_village_building_default;
    layout.buildings[1].id = 5;
    layout.buildings[2] = lit_building(6, 2);
    const ApiLightsConfig settings = {.wled = {.enabled = true, .address = "wled.local"}};
    LightsConfig config;
    TEST_ASSERT(lights_config_compose(&settings, &layout, &config) == NULL);
    TEST_ASSERT(config.houses_count == 2 && config.settings.wled.enabled);
    TEST_ASSERT(config.houses[0].building == 6 && config.houses[1].building == 4);
    layout.buildings_count = 33;
    for (uint16_t i = 0; i < 33; i++) layout.buildings[i] = lit_building((uint16_t)(i + 1), (uint16_t)(i * 7));
    TEST_ASSERT(strcmp(lights_config_compose(&settings, &layout, &config), "More than 32 buildings have lights") == 0);
}

static const Test tests[] = {
    {.name = "the effect list reads WLED 0.14", .run = the_effect_list_reads_wled_0_14},
    {.name = "the effect list leaves out placeholders", .run = the_effect_list_leaves_out_placeholders},
    {.name = "an effect name decodes its escapes and is cut whole",
     .run = an_effect_name_decodes_its_escapes_and_is_cut_whole},
    {.name = "the board reads from its info", .run = the_board_reads_from_its_info},
    {.name = "a configuration is checked", .run = a_configuration_is_checked},
    {.name = "connecting sets up each house then clears the rest",
     .run = connecting_sets_up_each_house_then_clears_the_rest},
    {.name = "a long setup is split into messages that fit", .run = a_long_setup_is_split_into_messages_that_fit},
    {.name = "changes wait and merge into one message", .run = changes_wait_and_merge_into_one_message},
    {.name = "the village switch turns every house", .run = the_village_switch_turns_every_house},
    {.name = "find flashes a house and puts it back", .run = find_flashes_a_house_and_puts_it_back},
    {.name = "nothing is sent while disconnected", .run = nothing_is_sent_while_disconnected},
    {.name = "a new configuration keeps switches by building", .run = a_new_configuration_keeps_switches_by_building},
    {.name = "lit buildings become houses by first LED", .run = lit_buildings_become_houses_by_first_led},
    {.name = "a look can be RGB with an unknown effect", .run = a_look_can_be_rgb_with_an_unknown_effect},
};

const TestSuite lights_tests = {.name = "lights", .tests = tests, .count = TEST_COUNT(tests)};
