/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "lights_moments_private.h"

#define MOMENTS_MS_PER_SECOND 1000
#define MOMENTS_CATCH_UP_MIN 5
#define MOMENTS_DUSK_LATE_MIN 60
#define MOMENTS_PERCENT 100
#define MOMENTS_MINUTES_PER_HOUR 60
#define MOMENTS_NO_DAY INT32_MIN
#define MOMENTS_SEED_FALLBACK 0x9e3779b9u

void lights_moments_init(LightsMoments *const moments, const uint32_t seed) {
    *moments = (LightsMoments){
        .random = seed ? seed : MOMENTS_SEED_FALLBACK,
        .settled = false,
        .dusk_day = MOMENTS_NO_DAY,
    };
}

uint32_t lights_moments_random(LightsMoments *const moments, const uint32_t below) {
    uint32_t value = moments->random;
    value ^= value << 13;
    value ^= value >> 17;
    value ^= value << 5;
    moments->random = value;
    return value % below;
}

int16_t moments_minute(const char *const text) {
    const int hours = (text[0] - '0') * 10 + (text[1] - '0');
    const int minutes = (text[3] - '0') * 10 + (text[4] - '0');
    return (int16_t)(hours * MOMENTS_MINUTES_PER_HOUR + minutes);
}

bool moments_in_window(const int16_t minute, const int16_t start, const int16_t stop) {
    if (start == stop) return false;
    if (start < stop) return minute >= start && minute < stop;
    return minute >= start || minute < stop;
}

static int moments_ahead(const int16_t from, const int16_t to) {
    return (to - from + LIGHTS_MINUTES_PER_DAY) % LIGHTS_MINUTES_PER_DAY;
}

static bool moments_crossed(const MomentsStep *const step, const int16_t target) {
    const int ahead = moments_ahead(step->moments->last_minute, target);
    return ahead >= 1 && ahead <= moments_ahead(step->moments->last_minute, step->clock->minute);
}

int16_t lights_moments_dusk(const LightsConfig *const config, const LightsMomentsClock *const clock) {
    const ApiLightsDusk *const dusk = &config->settings.moments.dusk;
    if (!dusk->enabled || !clock->known || clock->sunset == LIGHTS_MOMENTS_NO_TIME) return LIGHTS_MOMENTS_NO_TIME;
    const int cloud = dusk->weather && clock->cloud_cover >= 0 ? clock->cloud_cover : 0;
    const int start = clock->sunset - dusk->before_sunset_min - API_DUSK_WEATHER_MIN * cloud / MOMENTS_PERCENT;
    return (int16_t)(start < 0 ? 0 : start);
}

bool lights_moments_now(const LightsMoments *const moments, ApiLightsMoment *const out) {
    if (moments->sequence.running) {
        *out = moments->sequence.moment;
        return true;
    }
    bool night_life = false;
    for (uint8_t house = 0; house < LIGHTS_HOUSE_LIMIT; house++) {
        const LightsVisit *const visit = &moments->visits[house];
        if (!visit->active) continue;
        if (visit->moment == API_LIGHTS_MOMENT_HOUSE_PARTY) {
            *out = API_LIGHTS_MOMENT_HOUSE_PARTY;
            return true;
        }
        night_life = true;
    }
    if (night_life) *out = API_LIGHTS_MOMENT_NIGHT_LIFE;
    return night_life;
}

void moments_emit(
    MomentsStep *const step,
    const uint8_t house,
    const LightsChangeKind kind,
    const ApiLightsMoment moment
) {
    const bool on = step->on[house];
    if ((kind == LIGHTS_CHANGE_ON && on) || (kind == LIGHTS_CHANGE_OFF && !on)) return;
    LightsChanges *const out = step->out;
    if (out->count == LIGHTS_CHANGE_LIMIT) return;
    out->items[out->count++] = (LightsChange){.house = house, .kind = kind, .moment = moment};
    if (kind != LIGHTS_CHANGE_PARTY_END) step->on[house] = kind != LIGHTS_CHANGE_OFF;
}

static int16_t moments_on_at(const MomentsStep *const step, const uint8_t house) {
    const ApiVillageSchedule *const schedule = &step->config->houses[house].lights.schedule;
    return schedule->has_on ? moments_minute(schedule->on) : step->dusk;
}

static int16_t moments_off_at(const MomentsStep *const step, const uint8_t house) {
    const ApiVillageSchedule *const schedule = &step->config->houses[house].lights.schedule;
    if (schedule->has_off) return moments_minute(schedule->off);
    const ApiLightsOut *const lights_out = &step->config->settings.moments.lights_out;
    return lights_out->enabled ? moments_minute(lights_out->time) : LIGHTS_MOMENTS_NO_TIME;
}

static void moments_settle(MomentsStep *const step) {
    for (uint8_t house = 0; house < step->config->houses_count; house++) {
        const int16_t on_at = moments_on_at(step, house);
        const int16_t off_at = moments_off_at(step, house);
        if (on_at == LIGHTS_MOMENTS_NO_TIME || off_at == LIGHTS_MOMENTS_NO_TIME) continue;
        if (moments_in_window(step->clock->minute, on_at, off_at)) {
            moments_emit(step, house, LIGHTS_CHANGE_ON, API_LIGHTS_MOMENT_DUSK);
        } else {
            moments_emit(step, house, LIGHTS_CHANGE_OFF, API_LIGHTS_MOMENT_LIGHTS_OUT);
        }
    }
    step->moments->sequence.running = false;
    if (step->dusk != LIGHTS_MOMENTS_NO_TIME && step->clock->minute >= step->dusk) {
        step->moments->dusk_day = step->clock->day;
    }
}

static int moments_house_index(const LightsConfig *const config, const uint16_t building) {
    for (size_t i = 0; i < config->houses_count; i++) {
        if (config->houses[i].building == building) return (int)i;
    }
    return -1;
}

static bool moments_in_sequence(const LightsHouse *const house, const ApiLightsMoment moment) {
    const ApiVillageSchedule *const schedule = &house->lights.schedule;
    return moment == API_LIGHTS_MOMENT_DUSK ? !schedule->has_on : !schedule->has_off;
}

static void moments_shuffle(LightsMoments *const moments, LightsSequence *const sequence) {
    for (uint8_t i = sequence->count; i > 1; i--) {
        const uint32_t j = lights_moments_random(moments, i);
        const uint16_t building = sequence->order[i - 1];
        sequence->order[i - 1] = sequence->order[j];
        sequence->order[j] = building;
    }
}

static void moments_start(MomentsStep *const step, const ApiLightsMoment moment) {
    LightsSequence *const sequence = &step->moments->sequence;
    *sequence = (LightsSequence){.running = true, .moment = moment, .step_ms = step->clock->now_ms};
    for (uint8_t house = 0; house < step->config->houses_count; house++) {
        const LightsHouse *const lit = &step->config->houses[house];
        if (moments_in_sequence(lit, moment)) sequence->order[sequence->count++] = lit->building;
    }
    moments_shuffle(step->moments, sequence);
    if (moment == API_LIGHTS_MOMENT_LIGHTS_OUT) moments_end_parties(step);
}

static uint16_t moments_gap_s(const LightsConfig *const config, const ApiLightsMoment moment) {
    return moment == API_LIGHTS_MOMENT_DUSK ? config->settings.moments.dusk.gap_s
                                            : config->settings.moments.lights_out.gap_s;
}

static void moments_sequence_step(MomentsStep *const step) {
    LightsSequence *const sequence = &step->moments->sequence;
    if (!sequence->running || step->clock->now_ms < sequence->step_ms) return;
    const bool lighting = sequence->moment == API_LIGHTS_MOMENT_DUSK;
    while (sequence->next < sequence->count) {
        const int house = moments_house_index(step->config, sequence->order[sequence->next++]);
        if (house < 0 || step->on[house] == lighting) continue;
        if (!lighting) moments_end_visit(step, (uint8_t)house);
        moments_emit(step, (uint8_t)house, lighting ? LIGHTS_CHANGE_ON : LIGHTS_CHANGE_OFF, sequence->moment);
        sequence->step_ms =
            step->clock->now_ms + (int64_t)moments_gap_s(step->config, sequence->moment) * MOMENTS_MS_PER_SECOND;
        return;
    }
    sequence->running = false;
}

static void moments_cross_schedules(MomentsStep *const step) {
    for (uint8_t house = 0; house < step->config->houses_count; house++) {
        const ApiVillageSchedule *const schedule = &step->config->houses[house].lights.schedule;
        if (schedule->has_on && moments_crossed(step, moments_minute(schedule->on))) {
            moments_end_visit(step, house);
            moments_emit(step, house, LIGHTS_CHANGE_ON, API_LIGHTS_MOMENT_DUSK);
        }
        if (schedule->has_off && moments_crossed(step, moments_minute(schedule->off))) {
            moments_end_visit(step, house);
            moments_emit(step, house, LIGHTS_CHANGE_OFF, API_LIGHTS_MOMENT_LIGHTS_OUT);
        }
    }
}

static void moments_cross(MomentsStep *const step) {
    moments_cross_schedules(step);
    const ApiLightsOut *const lights_out = &step->config->settings.moments.lights_out;
    if (lights_out->enabled && moments_crossed(step, moments_minute(lights_out->time))) {
        moments_start(step, API_LIGHTS_MOMENT_LIGHTS_OUT);
    }
}

static void moments_dusk_due(MomentsStep *const step) {
    const LightsMomentsClock *const clock = step->clock;
    if (step->dusk == LIGHTS_MOMENTS_NO_TIME || clock->day == step->moments->dusk_day) return;
    if (clock->minute < step->dusk || clock->minute >= step->dusk + MOMENTS_DUSK_LATE_MIN) return;
    step->moments->dusk_day = clock->day;
    moments_start(step, API_LIGHTS_MOMENT_DUSK);
}

static void moments_follow_clock(MomentsStep *const step) {
    LightsMoments *const moments = step->moments;
    const int passed = moments_ahead(moments->last_minute, step->clock->minute);
    if (!moments->settled || passed > MOMENTS_CATCH_UP_MIN) {
        moments_settle(step);
    } else if (passed > 0) {
        moments_cross(step);
    }
    moments->last_minute = step->clock->minute;
    moments->settled = true;
    moments_dusk_due(step);
}

void lights_moments_step(
    LightsMoments *const moments,
    const LightsConfig *const config,
    const LightsMomentsClock *const clock,
    const bool house_on[],
    LightsChanges *const out
) {
    MomentsStep step = {
        .moments = moments,
        .config = config,
        .clock = clock,
        .dusk = lights_moments_dusk(config, clock),
        .out = out,
    };
    memcpy(step.on, house_on, sizeof(bool) * config->houses_count);
    out->count = 0;
    moments_end_visits(&step);
    if (clock->known) moments_follow_clock(&step);
    moments_sequence_step(&step);
    if (clock->known) moments_chances(&step);
}

void lights_moments_rehouse(
    LightsMoments *const moments,
    const LightsConfig *const before,
    const LightsConfig *const after
) {
    LightsVisit visits[LIGHTS_HOUSE_LIMIT] = {0};
    for (size_t i = 0; i < after->houses_count; i++) {
        const int was = moments_house_index(before, after->houses[i].building);
        if (was >= 0) visits[i] = moments->visits[was];
    }
    memcpy(moments->visits, visits, sizeof(visits));
}
