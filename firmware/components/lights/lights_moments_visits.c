/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_moments_private.h"

static uint32_t moments_interval_ms(LightsMoments *const moments, const uint32_t every_min) {
    const uint32_t every_ms = every_min * MOMENTS_MS_PER_MINUTE;
    return every_ms / 2 + lights_moments_random(moments, every_ms);
}

static void moments_finish(MomentsStep *const step, const uint8_t house) {
    LightsVisit *const visit = &step->moments->visits[house];
    visit->active = false;
    if (visit->moment != API_LIGHTS_MOMENT_HOUSE_PARTY) {
        moments_emit(step, house, LIGHTS_CHANGE_OFF, API_LIGHTS_MOMENT_NIGHT_LIFE);
        return;
    }
    moments_emit(step, house, LIGHTS_CHANGE_PARTY_END, API_LIGHTS_MOMENT_HOUSE_PARTY);
    if (!visit->was_on) moments_emit(step, house, LIGHTS_CHANGE_OFF, API_LIGHTS_MOMENT_HOUSE_PARTY);
}

void moments_end_visits(MomentsStep *const step) {
    for (uint8_t house = 0; house < step->config->houses_count; house++) {
        const LightsVisit *const visit = &step->moments->visits[house];
        if (visit->active && step->clock->now_ms >= visit->until_ms) moments_finish(step, house);
    }
}

void moments_end_visit(MomentsStep *const step, const uint8_t house) {
    LightsVisit *const visit = &step->moments->visits[house];
    if (!visit->active) return;
    visit->active = false;
    if (visit->moment == API_LIGHTS_MOMENT_HOUSE_PARTY) {
        moments_emit(step, house, LIGHTS_CHANGE_PARTY_END, API_LIGHTS_MOMENT_HOUSE_PARTY);
    }
}

void moments_end_parties(MomentsStep *const step) {
    for (uint8_t house = 0; house < step->config->houses_count; house++) {
        if (step->moments->visits[house].moment == API_LIGHTS_MOMENT_HOUSE_PARTY) moments_end_visit(step, house);
    }
}

static bool moments_can_visit(const MomentsStep *const step, const uint8_t house, const bool party) {
    return !step->moments->visits[house].active && step->on[house] == party;
}

static void moments_visit(MomentsStep *const step, const ApiLightsMoment moment) {
    const bool party = moment == API_LIGHTS_MOMENT_HOUSE_PARTY;
    uint8_t candidates = 0;
    for (uint8_t house = 0; house < step->config->houses_count; house++) {
        if (moments_can_visit(step, house, party)) candidates++;
    }
    if (candidates == 0) return;
    uint32_t pick = lights_moments_random(step->moments, candidates);
    for (uint8_t house = 0; house < step->config->houses_count; house++) {
        if (!moments_can_visit(step, house, party) || pick-- > 0) continue;
        const ApiLightsMoments *const settings = &step->config->settings.moments;
        const uint32_t stay_min = party ? settings->house_party.party_min : settings->night_life.stay_min;
        step->moments->visits[house] = (LightsVisit){
            .active = true,
            .moment = moment,
            .until_ms = step->clock->now_ms + (int64_t)stay_min * MOMENTS_MS_PER_MINUTE,
            .was_on = step->on[house],
        };
        moments_emit(step, house, party ? LIGHTS_CHANGE_PARTY : LIGHTS_CHANGE_ON, moment);
        return;
    }
}

static void moments_chance(
    MomentsStep *const step,
    int64_t *const next_ms,
    const bool open,
    const uint32_t every_min,
    const ApiLightsMoment moment
) {
    const int64_t now_ms = step->clock->now_ms;
    if (!open) {
        *next_ms = 0;
        return;
    }
    if (*next_ms != 0 && now_ms < *next_ms) return;
    const bool first = *next_ms == 0;
    *next_ms = now_ms + moments_interval_ms(step->moments, every_min);
    if (!first) moments_visit(step, moment);
}

void moments_chances(MomentsStep *const step) {
    const ApiLightsMoments *const settings = &step->config->settings.moments;
    const int16_t minute = step->clock->minute;
    const int16_t lights_out = (int16_t)clock_minute(settings->lights_out.time);
    const bool night = moments_in_window(minute, lights_out, (int16_t)clock_minute(settings->night_life.until));
    const bool evening = step->dusk != LIGHTS_MOMENTS_NO_TIME && moments_in_window(minute, step->dusk, lights_out);
    LightsMoments *const moments = step->moments;
    moments_chance(
        step,
        &moments->night_life_ms,
        settings->night_life.enabled && night,
        settings->night_life.every_min,
        API_LIGHTS_MOMENT_NIGHT_LIFE
    );
    moments_chance(
        step,
        &moments->party_ms,
        settings->house_party.enabled && evening,
        settings->house_party.every_min,
        API_LIGHTS_MOMENT_HOUSE_PARTY
    );
}

void lights_moments_party(
    LightsMoments *const moments,
    const LightsConfig *const config,
    const uint8_t house,
    const bool on,
    const int64_t now_ms,
    LightsChanges *const out
) {
    LightsVisit *const visit = &moments->visits[house];
    const bool was_on = visit->active ? visit->was_on : on;
    *visit = (LightsVisit){
        .active = true,
        .moment = API_LIGHTS_MOMENT_HOUSE_PARTY,
        .until_ms = now_ms + (int64_t)config->settings.moments.house_party.party_min * MOMENTS_MS_PER_MINUTE,
        .was_on = was_on,
    };
    out->items[0] =
        (LightsChange){.house = house, .kind = LIGHTS_CHANGE_PARTY, .moment = API_LIGHTS_MOMENT_HOUSE_PARTY};
    out->count = 1;
}

bool lights_moments_manual(LightsMoments *const moments, const uint8_t house) {
    LightsVisit *const visit = &moments->visits[house];
    const bool party = visit->active && visit->moment == API_LIGHTS_MOMENT_HOUSE_PARTY;
    visit->active = false;
    return party;
}
