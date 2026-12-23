/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "test.h"
#include "wled_board.h"
#include "wled_effect_names.h"
#include "wled_effects.h"

static void the_effect_list_reads_wled_0_14(void) {
    WledEffects effects;
    TEST_ASSERT(wled_effects_parse(wled_effects_0_14, &effects));
    TEST_ASSERT(effects.count == 187);
    TEST_ASSERT(wled_effect_id(&effects, "Candle Multi") == 102);
    TEST_ASSERT(wled_effect_id(&effects, "Solid") == 0 && wled_effect_id(&effects, "Blink") == 1);
    TEST_ASSERT(wled_effect_id(&effects, "Akemi") == 186);
    TEST_ASSERT(wled_effect_id(&effects, "Nothing") == WLED_EFFECT_NONE);
}

static void the_effect_list_leaves_out_placeholders(void) {
    WledEffects effects;
    TEST_ASSERT(wled_effects_parse(" [\"Solid\", \"RSVD\",\"-\",\"Say \\\"hi\\\"\"] ", &effects));
    TEST_ASSERT(effects.count == 4);
    WledEffectCursor cursor = {.offset = 0, .id = 0};
    ApiLightsEffect effect;
    TEST_ASSERT(wled_effects_next(&effects, &cursor, &effect) && effect.id == 0);
    TEST_ASSERT(wled_effects_next(&effects, &cursor, &effect) && effect.id == 3);
    TEST_ASSERT(strcmp(effect.name, "Say \"hi\"") == 0);
    TEST_ASSERT(!wled_effects_next(&effects, &cursor, &effect));
    TEST_ASSERT(!wled_effects_parse("{\"Solid\"}", &effects) && !wled_effects_parse("[\"Solid", &effects));
}

static void an_effect_name_decodes_its_escapes_and_is_cut_whole(void) {
    WledEffects effects;
    TEST_ASSERT(wled_effects_parse(
        "[\"Caf\\u00e9 \\ud83c\\udf84\", "
        "\"\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u00e9\\u"
        "00e9\\u00e9\"]",
        &effects
    ));
    TEST_ASSERT(effects.count == 2 && wled_effect_id(&effects, "Caf\xc3\xa9 \xf0\x9f\x8e\x84") == 0);
    WledEffectCursor cursor = {.offset = 0, .id = 0};
    ApiLightsEffect effect;
    TEST_ASSERT(wled_effects_next(&effects, &cursor, &effect) && wled_effects_next(&effects, &cursor, &effect));
    TEST_ASSERT(effect.id == 1 && strlen(effect.name) % 2 == 0 && strlen(effect.name) < sizeof(effect.name));
}

static void the_board_reads_from_its_info(void) {
    ApiLightsBoard read;
    TEST_ASSERT(wled_board_parse("{\"ver\":\"0.14.0\",\"leds\":{\"count\":224,\"maxseg\":32,\"rgbw\":true}}", &read));
    TEST_ASSERT(strcmp(read.version, "0.14.0") == 0 && read.led_count == 224 && read.segment_limit == 32);
    TEST_ASSERT(!wled_board_parse("{\"leds\":{}}", &read) && !wled_board_parse("nope", &read));
}

static const Test tests[] = {
    {.name = "the effect list reads WLED 0.14", .run = the_effect_list_reads_wled_0_14},
    {.name = "the effect list leaves out placeholders", .run = the_effect_list_leaves_out_placeholders},
    {.name = "an effect name decodes its escapes and is cut whole",
     .run = an_effect_name_decodes_its_escapes_and_is_cut_whole},
    {.name = "the board reads from its info", .run = the_board_reads_from_its_info},
};

const TestSuite wled_tests = {.name = "wled", .tests = tests, .count = TEST_COUNT(tests)};
