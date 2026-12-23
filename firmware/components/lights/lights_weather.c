/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_weather.h"

#include "lights_moments.h"
#include "local_clock.h"

#define WEATHER_AFTERNOON_MIN (13 * CLOCK_MINUTES_PER_HOUR)
#define WEATHER_BEFORE_DUSK_MIN 60
#define WEATHER_NO_DAY INT32_MIN

void lights_weather_init(LightsWeather *const weather) {
    *weather = (LightsWeather){
        .cloud_day = WEATHER_NO_DAY,
        .cloud = LIGHTS_MOMENTS_NO_CLOUD,
        .afternoon_day = WEATHER_NO_DAY,
        .before_dusk_day = WEATHER_NO_DAY,
        .last_minute = -1,
        .asked = false,
    };
}

static bool lights_weather_due(
    LightsWeather *const weather,
    int32_t *const done_day,
    const LightsWeatherAsk *const ask,
    const bool now,
    const LightsWeatherRoom room
) {
    if (!now || *done_day == ask->day || !room()) return false;
    weather->request = (LightsWeatherRequest){
        .location = ask->location,
        .day = ask->day,
        .hour = (int8_t)(ask->dusk / CLOCK_MINUTES_PER_HOUR),
    };
    weather->asked = true;
    *done_day = ask->day;
    return true;
}

void lights_weather_tick(
    LightsWeather *const weather,
    const LightsWeatherAsk *const ask,
    const LightsWeatherRoom room
) {
    if (ask->minute == weather->last_minute) return;
    weather->last_minute = ask->minute;
    if (!ask->wanted || ask->dusk == LIGHTS_MOMENTS_NO_TIME) return;
    const bool before_dusk = ask->minute >= ask->dusk - WEATHER_BEFORE_DUSK_MIN && ask->minute < ask->dusk;
    const bool afternoon = ask->minute >= WEATHER_AFTERNOON_MIN && ask->minute < ask->dusk && !before_dusk;
    if (lights_weather_due(weather, &weather->before_dusk_day, ask, before_dusk, room)) return;
    lights_weather_due(weather, &weather->afternoon_day, ask, afternoon, room);
}

bool lights_weather_take(LightsWeather *const weather, LightsWeatherRequest *const out) {
    if (!weather->asked) return false;
    *out = weather->request;
    weather->asked = false;
    return true;
}

void lights_weather_deliver(LightsWeather *const weather, const int32_t day, const int8_t cloud) {
    if (cloud == LIGHTS_MOMENTS_NO_CLOUD) return;
    weather->cloud = cloud;
    weather->cloud_day = day;
}

int8_t lights_weather_cloud(const LightsWeather *const weather, const int32_t day) {
    return weather->cloud_day == day ? weather->cloud : LIGHTS_MOMENTS_NO_CLOUD;
}
