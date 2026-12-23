/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "lights.h"
#include "test.h"
#include "wled_effects.h"

#define MESSAGE_START "{\"on\":true,\"tt\":10,\"seg\":["
#define MESSAGE_END "]}"
#define ITEM_SIZE 256
#define SETUP_LOOK "\"bri\":192,\"col\":[[255,146,39,0]],\"fx\":102,\"sx\":128,\"ix\":128"
#define LARGEST_EFFECT 32767
#define LARGEST_LED_COUNT 32

static const ApiLightsBoard board = {.version = "0.14.0", .led_count = 224, .segment_limit = 32};

static Lights lights;
static char message[LIGHTS_MESSAGE_LIMIT + 1];
static ApiCodecWriter writer;

static void connect(const uint8_t count) {
    LightsConfig config = {.settings = {.wled = {.enabled = true, .address = "wled.local"}}, .houses_count = count};
    for (uint8_t i = 0; i < count; i++) {
        config.houses[i] = (LightsHouse){.building = (uint16_t)(i + 1), .lights = api_village_lights_default};
        config.houses[i].lights.first_led = (uint16_t)(i * 7);
    }
    lights_init(&lights, &config, 1);
    lights_effects_parse(wled_effects_0_14, &lights.effects);
    lights_connected(&lights, &board);
    while (lights_next_message(&lights, 0, &writer, message, sizeof(message)) > 0) continue;
}

static bool sends(const uint8_t id, const uint8_t pending, const char *const expected) {
    lights.pending[id] = pending;
    const size_t length = lights_next_message(&lights, 0, &writer, message, sizeof(message));
    return length == strlen(expected) && strcmp(message, expected) == 0;
}

static size_t setup_item(const uint8_t id, char *const out) {
    const unsigned first = id * 7u;
    return (size_t)snprintf(
        out,
        ITEM_SIZE,
        "{\"id\":%u,\"start\":%u,\"stop\":%u,\"grp\":1,\"spc\":0,\"of\":0,\"on\":true," SETUP_LOOK "}",
        id,
        first,
        first + 7u
    );
}

static void a_clear_names_the_segment_and_stops_it(void) {
    connect(2);
    TEST_ASSERT(sends(5, LIGHTS_PENDING_CLEAR, MESSAGE_START "{\"id\":5,\"stop\":0}" MESSAGE_END));
}

static void a_full_item_sets_bounds_switch_and_look(void) {
    connect(2);
    const uint8_t all = LIGHTS_PENDING_BOUNDS | LIGHTS_PENDING_ON | LIGHTS_PENDING_LOOK;
    TEST_ASSERT(sends(
        1,
        all,
        MESSAGE_START "{\"id\":1,\"start\":7,\"stop\":14,\"grp\":1,\"spc\":0,\"of\":0,\"on\":true," SETUP_LOOK
                      "}" MESSAGE_END
    ));
}

static void finding_flashes_white(void) {
    connect(2);
    TEST_ASSERT(lights_find(&lights, 1, 0) == LIGHTS_HOUSE_STARTED);
    const size_t length = lights_next_message(&lights, 0, &writer, message, sizeof(message));
    const char *const expected = MESSAGE_START
        "{\"id\":0,\"on\":true,\"bri\":255,\"col\":[[255,255,255,255]],\"fx\":1,\"sx\":255,\"ix\":128}" MESSAGE_END;
    TEST_ASSERT(length == strlen(expected) && strcmp(message, expected) == 0);
}

static void a_party_shows_its_effect(void) {
    connect(2);
    lights.party_effect[0] = 42;
    TEST_ASSERT(sends(
        0,
        LIGHTS_PENDING_LOOK,
        MESSAGE_START "{\"id\":0,\"bri\":192,\"col\":[[255,146,39,0]],\"fx\":42,\"sx\":128,\"ix\":128}" MESSAGE_END
    ));
}

static size_t expected_from(const uint8_t first, char *const out, uint8_t *const next) {
    size_t length = (size_t)snprintf(out, LIGHTS_MESSAGE_LIMIT + 1, MESSAGE_START);
    uint8_t id = first;
    for (; id < LIGHTS_HOUSE_LIMIT; id++) {
        char item[ITEM_SIZE];
        const size_t item_length = setup_item(id, item);
        const size_t comma = id > first ? 1 : 0;
        if (length + comma + item_length + strlen(MESSAGE_END) > LIGHTS_MESSAGE_LIMIT) break;
        if (comma) out[length++] = ',';
        memcpy(out + length, item, item_length + 1);
        length += item_length;
    }
    memcpy(out + length, MESSAGE_END, sizeof(MESSAGE_END));
    *next = id;
    return length + strlen(MESSAGE_END);
}

static void a_full_message_spills_into_the_next(void) {
    connect(LIGHTS_HOUSE_LIMIT);
    const uint8_t all = LIGHTS_PENDING_BOUNDS | LIGHTS_PENDING_ON | LIGHTS_PENDING_LOOK;
    memset(lights.pending, all, sizeof(lights.pending));
    char expected[LIGHTS_MESSAGE_LIMIT + 1];
    uint8_t next = 0;
    const size_t first_length = expected_from(0, expected, &next);
    TEST_ASSERT(next > 0 && next < LIGHTS_HOUSE_LIMIT);
    TEST_ASSERT(lights_next_message(&lights, 0, &writer, message, sizeof(message)) == first_length);
    TEST_ASSERT(strcmp(message, expected) == 0);
    const uint8_t spilled = next;
    const size_t second_length = expected_from(spilled, expected, &next);
    TEST_ASSERT(lights_next_message(&lights, 0, &writer, message, sizeof(message)) == second_length);
    TEST_ASSERT(strcmp(message, expected) == 0);
}

static void the_largest_item_fits(void) {
    connect(LIGHTS_HOUSE_LIMIT);
    ApiVillageLights *const largest = &lights.config.houses[LIGHTS_HOUSE_LIMIT - 1].lights;
    largest->first_led = API_LIGHTS_LED_LIMIT - LARGEST_LED_COUNT;
    largest->led_count = LARGEST_LED_COUNT;
    largest->look.brightness = 255;
    largest->look.color_count = 4;
    memset(largest->look.color, 255, sizeof(largest->look.color));
    lights.party_effect[LIGHTS_HOUSE_LIMIT - 1] = LARGEST_EFFECT;
    lights.house_on[LIGHTS_HOUSE_LIMIT - 1] = false;
    TEST_ASSERT(sends(
        LIGHTS_HOUSE_LIMIT - 1,
        LIGHTS_PENDING_BOUNDS | LIGHTS_PENDING_ON | LIGHTS_PENDING_LOOK,
        MESSAGE_START "{\"id\":31,\"start\":1468,\"stop\":1500,\"grp\":1,\"spc\":0,\"of\":0,\"on\":false,\"bri\":255,"
                      "\"col\":[[255,255,255,255]],\"fx\":32767,\"sx\":128,\"ix\":128}" MESSAGE_END
    ));
}

static void a_refused_item_leaves_the_message_and_its_flags(void) {
    connect(2);
    const uint8_t all = LIGHTS_PENDING_BOUNDS | LIGHTS_PENDING_ON | LIGHTS_PENDING_LOOK;
    lights.pending[0] = all;
    lights.pending[1] = all;
    char first[ITEM_SIZE];
    const size_t first_length = setup_item(0, first);
    const char start[] = MESSAGE_START;
    const size_t fits_one = strlen(start) + first_length + strlen(MESSAGE_END);
    const size_t length = lights_next_message(&lights, 0, &writer, message, fits_one + 1);
    char expected[LIGHTS_MESSAGE_LIMIT + 1];
    snprintf(expected, sizeof(expected), "%s%s%s", start, first, MESSAGE_END);
    TEST_ASSERT(length == fits_one && strcmp(message, expected) == 0);
    TEST_ASSERT(lights.pending[0] == 0 && lights.pending[1] == all);
}

static const Test tests[] = {
    {.name = "a clear names the segment and stops it", .run = a_clear_names_the_segment_and_stops_it},
    {.name = "a full item sets bounds, switch and look", .run = a_full_item_sets_bounds_switch_and_look},
    {.name = "finding flashes white", .run = finding_flashes_white},
    {.name = "a party shows its effect", .run = a_party_shows_its_effect},
    {.name = "a full message spills into the next", .run = a_full_message_spills_into_the_next},
    {.name = "the largest item fits", .run = the_largest_item_fits},
    {.name = "a refused item leaves the message and its flags", .run = a_refused_item_leaves_the_message_and_its_flags},
};

const TestSuite lights_message_tests = {.name = "lights message", .tests = tests, .count = TEST_COUNT(tests)};
