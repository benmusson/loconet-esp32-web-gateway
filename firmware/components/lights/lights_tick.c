/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "lights_private.h"

#define LIGHTS_SEQUENCE_FADE 30
#define LIGHTS_NIGHT_LIFE_FADE 20
#define LIGHTS_PARTY_FALLBACK 9
#define LIGHTS_MINUTES_PER_HOUR 60
#define LIGHTS_PERCENT_LIMIT 100

static const char *const lights_party_effects[] =
    {"Rainbow", "Colorloop", "Theater Rainbow", "Colorwaves", "Pride 2015"};
#define LIGHTS_PARTY_EFFECT_COUNT (sizeof(lights_party_effects) / sizeof(lights_party_effects[0]))

static uint8_t lights_fade_of(const ApiLightsMoment moment) {
    switch (moment) {
    case API_LIGHTS_MOMENT_DUSK:
    case API_LIGHTS_MOMENT_LIGHTS_OUT:
        return LIGHTS_SEQUENCE_FADE;
    case API_LIGHTS_MOMENT_NIGHT_LIFE:
        return LIGHTS_NIGHT_LIFE_FADE;
    default:
        return LIGHTS_TRANSITION;
    }
}

static int16_t lights_party_effect(Lights *const lights) {
    int ids[LIGHTS_PARTY_EFFECT_COUNT];
    uint32_t count = 0;
    for (size_t i = 0; i < LIGHTS_PARTY_EFFECT_COUNT; i++) {
        const int id = lights_effect_id(&lights->effects, lights_party_effects[i]);
        if (id != LIGHTS_EFFECT_NONE) ids[count++] = id;
    }
    if (count == 0) return LIGHTS_PARTY_FALLBACK;
    return (int16_t)ids[lights_moments_random(&lights->moments, count)];
}

static void lights_light(Lights *const lights, const uint8_t house, const uint8_t fade) {
    if (!lights->village_on) {
        lights->village_on = true;
        for (uint8_t id = 0; id < lights->config.houses_count; id++) {
            lights->house_on[id] = false;
            lights_mark(lights, id, LIGHTS_PENDING_ON);
        }
    }
    lights->house_on[house] = true;
    lights_mark_fade(lights, house, LIGHTS_PENDING_ON, fade);
}

static void lights_apply(Lights *const lights, const LightsChange *const change) {
    const uint8_t fade = lights_fade_of(change->moment);
    const uint8_t house = change->house;
    switch (change->kind) {
    case LIGHTS_CHANGE_ON:
        lights_light(lights, house, fade);
        break;
    case LIGHTS_CHANGE_OFF:
        lights->house_on[house] = false;
        lights_mark_fade(lights, house, LIGHTS_PENDING_ON, fade);
        break;
    case LIGHTS_CHANGE_PARTY:
        lights->party_effect[house] = lights_party_effect(lights);
        lights_light(lights, house, fade);
        lights_mark_fade(lights, house, LIGHTS_PENDING_LOOK, fade);
        break;
    case LIGHTS_CHANGE_PARTY_END:
        lights->party_effect[house] = LIGHTS_NO_PARTY;
        lights_mark_fade(lights, house, LIGHTS_PENDING_LOOK, fade);
        break;
    }
}

static void lights_apply_all(Lights *const lights, const LightsChanges *const changes) {
    for (size_t i = 0; i < changes->count; i++) lights_apply(lights, &changes->items[i]);
}

static void lights_clock_text(const int16_t minute, char out[6]) {
    const unsigned of_day = (unsigned)minute % LIGHTS_MINUTES_PER_DAY;
    snprintf(out, 6, "%02u:%02u", of_day / LIGHTS_MINUTES_PER_HOUR, of_day % LIGHTS_MINUTES_PER_HOUR);
}

void lights_sky(const Lights *const lights, ApiLightsSky *const out) {
    const LightsMomentsClock *const clock = &lights->clock;
    const ApiLightsMoments *const moments = &lights->config.settings.moments;
    const int16_t dusk = lights_moments_dusk(&lights->config, clock);
    ApiLightsMoment moment = API_LIGHTS_MOMENT_DUSK;
    const bool has_moment = lights_moments_now(&lights->moments, &moment);
    *out = (ApiLightsSky){
        .has_moment = has_moment,
        .moment = moment,
        .has_sunset = clock->known && clock->sunset != LIGHTS_MOMENTS_NO_TIME,
        .has_dusk = dusk != LIGHTS_MOMENTS_NO_TIME,
        .has_cloud_cover =
            moments->dusk.weather && clock->cloud_cover >= 0 && clock->cloud_cover <= LIGHTS_PERCENT_LIMIT,
        .cloud_cover = (uint8_t)(clock->cloud_cover < 0 ? 0 : clock->cloud_cover),
    };
    if (out->has_sunset) lights_clock_text(clock->sunset, out->sunset);
    if (out->has_dusk) lights_clock_text(dusk, out->dusk);
}

static bool lights_sky_same(const ApiLightsSky *const a, const ApiLightsSky *const b) {
    return a->has_moment == b->has_moment
        && (!a->has_moment || a->moment == b->moment)
        && a->has_sunset == b->has_sunset
        && strcmp(a->sunset, b->sunset) == 0
        && a->has_dusk == b->has_dusk
        && strcmp(a->dusk, b->dusk) == 0
        && a->has_cloud_cover == b->has_cloud_cover
        && a->cloud_cover == b->cloud_cover;
}

bool lights_tick_moments(Lights *const lights, const LightsMomentsClock *const clock) {
    ApiLightsSky before;
    lights_sky(lights, &before);
    lights->clock = *clock;
    LightsChanges changes;
    lights_moments_step(&lights->moments, &lights->config, clock, lights->house_on, &changes);
    lights_apply_all(lights, &changes);
    ApiLightsSky after;
    lights_sky(lights, &after);
    return changes.count > 0 || !lights_sky_same(&before, &after);
}

LightsHouseResult lights_party(Lights *const lights, const uint16_t building, const int64_t now_ms) {
    const int index = lights_house_index(&lights->config, building);
    if (index < 0) return LIGHTS_HOUSE_MISSING;
    if (!lights->connected) return LIGHTS_HOUSE_NOT_CONNECTED;
    LightsChanges changes;
    const bool on = lights->village_on && lights->house_on[index];
    lights_moments_party(&lights->moments, &lights->config, (uint8_t)index, on, now_ms, &changes);
    lights_apply_all(lights, &changes);
    return LIGHTS_HOUSE_STARTED;
}
