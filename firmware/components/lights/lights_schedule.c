/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights.h"

static LightsWeatherAsk lights_weather_ask(const Lights *const lights, const LightsMomentsClock *const clock) {
    const ApiLightsConfig *const settings = &lights->config.settings;
    return (LightsWeatherAsk){
        .wanted = settings->moments.dusk.weather && settings->has_location && clock->known,
        .location = settings->location,
        .day = clock->day,
        .minute = clock->minute,
        .dusk = lights_moments_dusk(&lights->config, clock),
    };
}

bool lights_tick_schedule(Lights *const lights, LightsMomentsClock *const clock, const LightsWeatherRoom room) {
    const LightsWeatherAsk ask = lights_weather_ask(lights, clock);
    clock->cloud_cover = ask.wanted ? lights_weather_cloud(&lights->weather, clock->day) : LIGHTS_MOMENTS_NO_CLOUD;
    const bool changed = lights_tick_moments(lights, clock);
    lights_weather_tick(&lights->weather, &ask, room);
    return changed;
}

bool lights_due(const Lights *const lights, const int64_t now_ms) {
    if (!lights->connected) return false;
    for (uint8_t id = 0; id < LIGHTS_HOUSE_LIMIT; id++) {
        if (lights->pending[id]) return true;
        if (lights->finding[id] && now_ms >= lights->find_until_ms[id]) return true;
    }
    return false;
}
