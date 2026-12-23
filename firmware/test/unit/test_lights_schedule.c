/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "lights.h"
#include "test.h"
#include "wled_effect_names.h"

#define SCHEDULE_DAY 20809
#define SCHEDULE_SUNSET 1000
#define SCHEDULE_DUSK 980
#define SCHEDULE_AFTERNOON 780
#define SCHEDULE_BEFORE_DUSK 930
#define SCHEDULE_HOUSES 4
#define SCHEDULE_CLOUD 80

static const ApiLightsBoard board = {.version = "0.14.0", .led_count = 224, .segment_limit = 32};

static Lights lights;
static LightsConfig config;
static char message[WLED_MESSAGE_LIMIT + 1];
static bool roomy;

static bool room(void) {
    return roomy;
}

static void setup(void) {
    config = (LightsConfig){.settings = api_lights_config_default, .houses_count = SCHEDULE_HOUSES};
    config.settings.has_location = true;
    config.settings.location = (ApiLightsLocation){.name = "Rochester", .latitude = 4316, .longitude = -7761};
    config.settings.moments.dusk.weather = true;
    for (uint16_t i = 0; i < SCHEDULE_HOUSES; i++) {
        config.houses[i] = (LightsHouse){.building = (uint16_t)(i + 1), .lights = api_village_lights_default};
        config.houses[i].lights.first_led = (uint16_t)(i * 7);
    }
    lights_init(&lights, &config, 7);
    wled_effects_parse(wled_effects_0_14, &lights.effects);
    lights_connected(&lights, &board);
    while (lights_next_message(&lights, 0, message, sizeof(message)) > 0) continue;
    roomy = true;
}

static LightsMomentsClock at(const int minute) {
    return (LightsMomentsClock){
        .now_ms = minute * 60000LL,
        .known = true,
        .day = SCHEDULE_DAY,
        .minute = (int16_t)minute,
        .sunset = SCHEDULE_SUNSET,
        .cloud_cover = LIGHTS_MOMENTS_NO_CLOUD,
    };
}

static LightsMomentsClock tick(const int minute) {
    LightsMomentsClock clock = at(minute);
    lights_tick_schedule(&lights, &clock, room);
    return clock;
}

static void a_tick_in_a_window_asks_for_the_weather(void) {
    setup();
    LightsWeatherRequest request;
    tick(SCHEDULE_AFTERNOON - 1);
    TEST_ASSERT(!lights_weather_take(&lights.weather, &request));
    tick(SCHEDULE_AFTERNOON);
    TEST_ASSERT(lights_weather_take(&lights.weather, &request));
    TEST_ASSERT(request.day == SCHEDULE_DAY && request.hour == SCHEDULE_DUSK / 60);
    TEST_ASSERT(request.location.latitude == 4316 && request.location.longitude == -7761);
    tick(SCHEDULE_AFTERNOON + 1);
    TEST_ASSERT(!lights_weather_take(&lights.weather, &request));
    tick(SCHEDULE_BEFORE_DUSK);
    TEST_ASSERT(lights_weather_take(&lights.weather, &request));
}

static void without_room_the_window_waits_a_minute(void) {
    setup();
    LightsWeatherRequest request;
    roomy = false;
    tick(SCHEDULE_AFTERNOON);
    TEST_ASSERT(!lights_weather_take(&lights.weather, &request));
    roomy = true;
    tick(SCHEDULE_AFTERNOON + 1);
    TEST_ASSERT(lights_weather_take(&lights.weather, &request));
}

static void a_delivered_reading_reaches_the_next_tick(void) {
    setup();
    LightsWeatherRequest request;
    tick(SCHEDULE_AFTERNOON);
    TEST_ASSERT(lights_weather_take(&lights.weather, &request));
    TEST_ASSERT(tick(SCHEDULE_AFTERNOON + 1).cloud_cover == LIGHTS_MOMENTS_NO_CLOUD);
    lights_weather_deliver(&lights.weather, request.day, SCHEDULE_CLOUD);
    TEST_ASSERT(tick(SCHEDULE_AFTERNOON + 2).cloud_cover == SCHEDULE_CLOUD);
}

static void a_failed_read_leaves_the_cloud_unknown(void) {
    setup();
    LightsWeatherRequest request;
    tick(SCHEDULE_AFTERNOON);
    TEST_ASSERT(lights_weather_take(&lights.weather, &request));
    lights_weather_deliver(&lights.weather, request.day, LIGHTS_MOMENTS_NO_CLOUD);
    TEST_ASSERT(tick(SCHEDULE_AFTERNOON + 1).cloud_cover == LIGHTS_MOMENTS_NO_CLOUD);
    TEST_ASSERT(!lights_weather_take(&lights.weather, &request));
}

static void what_the_tick_marks_is_what_goes_out(void) {
    setup();
    lights_switch(&lights, false);
    while (lights_next_message(&lights, 0, message, sizeof(message)) > 0) continue;
    TEST_ASSERT(!lights_due(&lights, 0));
    for (int minute = SCHEDULE_DUSK - 1; minute < SCHEDULE_DUSK + 3; minute++) tick(minute);
    TEST_ASSERT(lights_due(&lights, 0));
    TEST_ASSERT(lights_next_message(&lights, 0, message, sizeof(message)) > 0);
    TEST_ASSERT(strstr(message, "\"on\":true") != NULL);
    while (lights_next_message(&lights, 0, message, sizeof(message)) > 0) continue;
    TEST_ASSERT(!lights_due(&lights, 0));
}

static void a_disconnected_board_is_never_due(void) {
    setup();
    lights_switch(&lights, false);
    lights_disconnected(&lights);
    TEST_ASSERT(!lights_due(&lights, 0));
}

static const Test tests[] = {
    {.name = "a tick in a window asks for the weather", .run = a_tick_in_a_window_asks_for_the_weather},
    {.name = "without room the window waits a minute", .run = without_room_the_window_waits_a_minute},
    {.name = "a delivered reading reaches the next tick", .run = a_delivered_reading_reaches_the_next_tick},
    {.name = "a failed read leaves the cloud unknown", .run = a_failed_read_leaves_the_cloud_unknown},
    {.name = "what the tick marks is what goes out", .run = what_the_tick_marks_is_what_goes_out},
    {.name = "a disconnected board is never due", .run = a_disconnected_board_is_never_due},
};

const TestSuite lights_schedule_tests = {.name = "lights schedule", .tests = tests, .count = TEST_COUNT(tests)};
