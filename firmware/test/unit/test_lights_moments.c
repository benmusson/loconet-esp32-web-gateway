/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "lights.h"
#include "test.h"

#define MOMENTS_DAY 20809
#define MOMENTS_SUNSET 1000
#define MOMENTS_DUSK 980
#define MOMENTS_LIGHTS_OUT 1380
#define MOMENTS_HOUSES 4
#define MOMENTS_MINUTE_MS 60000

static LightsConfig config;
static LightsMoments moments;
static bool on[LIGHTS_HOUSE_LIMIT];
static LightsChanges changes;

static void setup(const bool lit) {
    config = (LightsConfig){.settings = {.moments = api_lights_config_default.moments}, .houses_count = MOMENTS_HOUSES};
    for (uint16_t i = 0; i < MOMENTS_HOUSES; i++) {
        config.houses[i] = (LightsHouse){.building = (uint16_t)(i + 1), .lights = api_village_lights_default};
    }
    lights_moments_init(&moments, 7);
    for (int i = 0; i < LIGHTS_HOUSE_LIMIT; i++) on[i] = lit;
}

static LightsMomentsClock at(const int minute, const int64_t now_ms) {
    return (LightsMomentsClock){
        .now_ms = now_ms,
        .known = true,
        .day = MOMENTS_DAY + minute / CLOCK_MINUTES_PER_DAY,
        .minute = (int16_t)(minute % CLOCK_MINUTES_PER_DAY),
        .sunset = MOMENTS_SUNSET,
        .cloud_cover = LIGHTS_MOMENTS_NO_CLOUD,
    };
}

static size_t step(const int minute, const int64_t now_ms) {
    const LightsMomentsClock clock = at(minute, now_ms);
    lights_moments_step(&moments, &config, &clock, on, &changes);
    for (size_t i = 0; i < changes.count; i++) {
        const LightsChange *const change = &changes.items[i];
        if (change->kind == LIGHTS_CHANGE_ON || change->kind == LIGHTS_CHANGE_PARTY) on[change->house] = true;
        if (change->kind == LIGHTS_CHANGE_OFF) on[change->house] = false;
    }
    return changes.count;
}

static int lit_count(void) {
    int count = 0;
    for (int i = 0; i < MOMENTS_HOUSES; i++) count += on[i];
    return count;
}

static void dusk_lights_one_house_at_a_time(void) {
    setup(false);
    TEST_ASSERT(step(MOMENTS_DUSK - 1, 0) == 0);
    TEST_ASSERT(step(MOMENTS_DUSK, 1000) == 1 && changes.items[0].kind == LIGHTS_CHANGE_ON);
    TEST_ASSERT(changes.items[0].moment == API_LIGHTS_MOMENT_DUSK);
    ApiLightsMoment now;
    TEST_ASSERT(lights_moments_now(&moments, &now) && now == API_LIGHTS_MOMENT_DUSK);
    TEST_ASSERT(step(MOMENTS_DUSK, 30000) == 0 && lit_count() == 1);
    TEST_ASSERT(step(MOMENTS_DUSK, 31000) == 1 && lit_count() == 2);
    TEST_ASSERT(step(MOMENTS_DUSK + 1, 61000) == 1 && step(MOMENTS_DUSK + 1, 91000) == 1 && lit_count() == 4);
    TEST_ASSERT(step(MOMENTS_DUSK + 2, 121000) == 0 && !lights_moments_now(&moments, &now));
}

static void dusk_order_is_random(void) {
    bool differs = false;
    uint8_t first = 0;
    for (uint32_t seed = 1; seed < 20 && !differs; seed++) {
        setup(false);
        lights_moments_init(&moments, seed);
        step(MOMENTS_DUSK - 1, 0);
        step(MOMENTS_DUSK, 1000);
        if (seed == 1) first = changes.items[0].house;
        differs = changes.items[0].house != first;
    }
    TEST_ASSERT(differs);
}

static void the_first_step_settles_every_house(void) {
    setup(true);
    TEST_ASSERT(step(10 * 60, 0) == MOMENTS_HOUSES && lit_count() == 0);
    setup(false);
    TEST_ASSERT(step(20 * 60, 0) == MOMENTS_HOUSES && lit_count() == MOMENTS_HOUSES);
    TEST_ASSERT(step(20 * 60 + 1, 60000) == 0);
}

static void lights_out_darkens_one_house_at_a_time(void) {
    setup(true);
    step(MOMENTS_LIGHTS_OUT - 1, 0);
    TEST_ASSERT(step(MOMENTS_LIGHTS_OUT, 60000) == 1 && changes.items[0].kind == LIGHTS_CHANGE_OFF);
    TEST_ASSERT(changes.items[0].moment == API_LIGHTS_MOMENT_LIGHTS_OUT);
    for (int64_t ms = 60000; ms <= 60000 + 3 * 45000; ms += 45000) step(MOMENTS_LIGHTS_OUT, ms);
    TEST_ASSERT(lit_count() == 0);
}

static void a_building_keeps_its_own_times(void) {
    setup(false);
    config.houses[0].lights.schedule =
        (ApiVillageSchedule){.has_on = true, .on = "15:00", .has_off = true, .off = "21:00"};
    step(14 * 60 + 59, 0);
    TEST_ASSERT(step(15 * 60, 60000) == 1 && changes.items[0].house == 0 && on[0]);
    step(MOMENTS_DUSK - 1, 120000);
    for (int64_t ms = 180000; ms < 180000 + 5 * 30000; ms += 30000) step(MOMENTS_DUSK, ms);
    TEST_ASSERT(lit_count() == MOMENTS_HOUSES);
    step(20 * 60 + 59, 600000);
    TEST_ASSERT(step(21 * 60, 660000) == 1 && changes.items[0].house == 0 && !on[0]);
}

static void a_switch_by_hand_holds_until_the_next_moment(void) {
    setup(true);
    step(20 * 60, 0);
    on[2] = false;
    TEST_ASSERT(step(20 * 60 + 1, 60000) == 0 && !on[2]);
    on[2] = true;
    step(MOMENTS_LIGHTS_OUT - 1, 120000);
    for (int64_t ms = 180000; ms < 180000 + 5 * 45000; ms += 45000) step(MOMENTS_LIGHTS_OUT, ms);
    TEST_ASSERT(!on[2]);
}

static void night_life_lights_a_dark_house_for_a_while(void) {
    setup(false);
    config.settings.moments.night_life.every_min = 5;
    step(MOMENTS_LIGHTS_OUT + 30, 0);
    int64_t lit_at = -1;
    for (int minute = 1; minute < 60 && lit_at < 0; minute++) {
        step(MOMENTS_LIGHTS_OUT + 30 + minute, minute * MOMENTS_MINUTE_MS);
        if (changes.count == 1 && changes.items[0].moment == API_LIGHTS_MOMENT_NIGHT_LIFE) lit_at = minute;
    }
    TEST_ASSERT(lit_at > 0 && lit_count() == 1);
    const int64_t stay_ms = (int64_t)config.settings.moments.night_life.stay_min * MOMENTS_MINUTE_MS;
    step(MOMENTS_LIGHTS_OUT + 30 + (int)lit_at, lit_at * MOMENTS_MINUTE_MS + stay_ms);
    TEST_ASSERT(lit_count() == 0);
}

static void night_life_stops_in_the_morning(void) {
    setup(false);
    config.settings.moments.night_life.every_min = 5;
    step(7 * 60, 0);
    for (int minute = 1; minute < 120; minute++) step(7 * 60 + minute, minute * MOMENTS_MINUTE_MS);
    TEST_ASSERT(lit_count() == 0);
}

static void a_party_plays_then_puts_the_house_back(void) {
    setup(false);
    step(10 * 60, 0);
    lights_moments_party(&moments, &config, 1, false, 1000, &changes);
    TEST_ASSERT(changes.count == 1 && changes.items[0].kind == LIGHTS_CHANGE_PARTY);
    on[1] = true;
    ApiLightsMoment now;
    TEST_ASSERT(lights_moments_now(&moments, &now) && now == API_LIGHTS_MOMENT_HOUSE_PARTY);
    TEST_ASSERT(step(10 * 60 + 1, 60000) == 0);
    TEST_ASSERT(step(10 * 60 + 3, 1000 + 3 * MOMENTS_MINUTE_MS) == 2);
    TEST_ASSERT(changes.items[0].kind == LIGHTS_CHANGE_PARTY_END && changes.items[1].kind == LIGHTS_CHANGE_OFF);
}

static void a_switch_by_hand_ends_a_party(void) {
    setup(true);
    step(20 * 60, 0);
    lights_moments_party(&moments, &config, 0, true, 0, &changes);
    TEST_ASSERT(lights_moments_manual(&moments, 0) && !lights_moments_manual(&moments, 0));
    TEST_ASSERT(step(20 * 60 + 5, 5 * MOMENTS_MINUTE_MS) == 0);
}

static void parties_start_in_the_evening(void) {
    setup(false);
    config.settings.moments.house_party = (ApiLightsHouseParty){.enabled = true, .every_min = 10, .party_min = 3};
    step(20 * 60, 0);
    bool partied = false;
    for (int minute = 1; minute < 60; minute++) {
        step(20 * 60 + minute, minute * MOMENTS_MINUTE_MS);
        for (size_t i = 0; i < changes.count; i++) partied |= changes.items[i].kind == LIGHTS_CHANGE_PARTY;
    }
    TEST_ASSERT(partied);
}

static void cloud_brings_dusk_forward(void) {
    setup(false);
    LightsMomentsClock clock = at(600, 0);
    TEST_ASSERT(lights_moments_dusk(&config, &clock) == MOMENTS_DUSK);
    clock.cloud_cover = 100;
    TEST_ASSERT(lights_moments_dusk(&config, &clock) == MOMENTS_DUSK);
    config.settings.moments.dusk.weather = true;
    TEST_ASSERT(lights_moments_dusk(&config, &clock) == MOMENTS_DUSK - 30);
    clock.cloud_cover = 50;
    TEST_ASSERT(lights_moments_dusk(&config, &clock) == MOMENTS_DUSK - 15);
    clock.sunset = LIGHTS_MOMENTS_NO_TIME;
    TEST_ASSERT(lights_moments_dusk(&config, &clock) == LIGHTS_MOMENTS_NO_TIME);
    config.settings.moments.dusk.enabled = false;
    clock.sunset = MOMENTS_SUNSET;
    TEST_ASSERT(lights_moments_dusk(&config, &clock) == LIGHTS_MOMENTS_NO_TIME);
}

static void nothing_happens_without_a_clock(void) {
    setup(true);
    LightsMomentsClock clock = at(10 * 60, 0);
    clock.known = false;
    lights_moments_step(&moments, &config, &clock, on, &changes);
    TEST_ASSERT(changes.count == 0);
}

static Lights lights;
static char message[LIGHTS_MESSAGE_LIMIT + 1];
static ApiCodecWriter writer;

static void a_moment_brings_the_village_back_on(void) {
    setup(false);
    lights_init(&lights, &config, 3);
    lights_connected(&lights, &(ApiLightsBoard){.led_count = 224, .segment_limit = 32});
    while (lights_next_message(&lights, 0, &writer, message, sizeof(message)) > 0) continue;
    lights_switch(&lights, false);
    while (lights_next_message(&lights, 0, &writer, message, sizeof(message)) > 0) continue;
    const LightsMomentsClock before = at(MOMENTS_DUSK - 1, 0);
    TEST_ASSERT(lights_tick_moments(&lights, &before));
    while (lights_next_message(&lights, 0, &writer, message, sizeof(message)) > 0) continue;
    const LightsMomentsClock dusk = at(MOMENTS_DUSK, 1000);
    TEST_ASSERT(lights_tick_moments(&lights, &dusk) && lights.village_on);
    int lit = 0;
    for (int i = 0; i < MOMENTS_HOUSES; i++) lit += lights.house_on[i];
    TEST_ASSERT(lit == 1);
    bool faded = false;
    bool quick = false;
    while (lights_next_message(&lights, 0, &writer, message, sizeof(message)) > 0) {
        faded |= strstr(message, "\"tt\":30") != NULL && strstr(message, "\"on\":true") != NULL;
        quick |= strstr(message, "\"tt\":10") != NULL && strstr(message, "\"on\":false") != NULL;
    }
    TEST_ASSERT(faded && quick);
    ApiLightsStatus status;
    lights_status(&lights, &status);
    TEST_ASSERT(status.sky.has_moment && status.sky.moment == API_LIGHTS_MOMENT_DUSK);
    TEST_ASSERT(strcmp(status.sky.sunset, "16:40") == 0 && strcmp(status.sky.dusk, "16:20") == 0);
}

static void a_party_sends_a_colourful_effect(void) {
    setup(true);
    lights_init(&lights, &config, 3);
    TEST_ASSERT(lights_party(&lights, 2, 0) == LIGHTS_HOUSE_NOT_CONNECTED);
    TEST_ASSERT(lights_party(&lights, 9, 0) == LIGHTS_HOUSE_MISSING);
    lights_connected(&lights, &(ApiLightsBoard){.led_count = 224, .segment_limit = 32});
    while (lights_next_message(&lights, 0, &writer, message, sizeof(message)) > 0) continue;
    TEST_ASSERT(lights_party(&lights, 2, 0) == LIGHTS_HOUSE_STARTED && lights.party_effect[1] == 9);
    TEST_ASSERT(
        lights_next_message(&lights, 0, &writer, message, sizeof(message)) > 0 && strstr(message, "\"fx\":9") != NULL
    );
    TEST_ASSERT(lights_switch_house(&lights, 2, true) && lights.party_effect[1] == LIGHTS_NO_PARTY);
    TEST_ASSERT(
        lights_next_message(&lights, 0, &writer, message, sizeof(message)) > 0 && strstr(message, "\"fx\":0") != NULL
    );
}

static const Test tests[] = {
    {.name = "dusk lights one house at a time", .run = dusk_lights_one_house_at_a_time},
    {.name = "dusk order is random", .run = dusk_order_is_random},
    {.name = "the first step settles every house", .run = the_first_step_settles_every_house},
    {.name = "lights out darkens one house at a time", .run = lights_out_darkens_one_house_at_a_time},
    {.name = "a building keeps its own times", .run = a_building_keeps_its_own_times},
    {.name = "a switch by hand holds until the next moment", .run = a_switch_by_hand_holds_until_the_next_moment},
    {.name = "night life lights a dark house for a while", .run = night_life_lights_a_dark_house_for_a_while},
    {.name = "night life stops in the morning", .run = night_life_stops_in_the_morning},
    {.name = "a party plays then puts the house back", .run = a_party_plays_then_puts_the_house_back},
    {.name = "a switch by hand ends a party", .run = a_switch_by_hand_ends_a_party},
    {.name = "parties start in the evening", .run = parties_start_in_the_evening},
    {.name = "cloud brings dusk forward", .run = cloud_brings_dusk_forward},
    {.name = "nothing happens without a clock", .run = nothing_happens_without_a_clock},
    {.name = "a moment brings the village back on", .run = a_moment_brings_the_village_back_on},
    {.name = "a party sends a colourful effect", .run = a_party_sends_a_colourful_effect},
};

const TestSuite lights_moments_tests = {.name = "lights_moments", .tests = tests, .count = TEST_COUNT(tests)};
