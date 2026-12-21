/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_plan.h"

#include "train_route.h"

#define TRAIN_RANDOM_FALLBACK_SEED 0x9E3779B9u

uint32_t train_random_seed(const uint32_t seed) {
    return seed == 0 ? TRAIN_RANDOM_FALLBACK_SEED : seed;
}

uint32_t train_random_next(uint32_t *const state) {
    uint32_t value = *state;
    value ^= value << 13;
    value ^= value >> 17;
    value ^= value << 5;
    *state = value;
    return value;
}

static uint32_t train_random_below(uint32_t *const state, const uint32_t bound) {
    return bound == 0 ? 0 : train_random_next(state) % bound;
}

static bool train_random_chance(uint32_t *const state, const uint8_t percent) {
    return train_random_below(state, TRAIN_PERCENT_MAX) < percent;
}

static uint8_t train_station_count_except(const TrainConfig *const config, const uint8_t excluded) {
    uint8_t count = 0;
    for (uint8_t zone = 1; zone <= train_zone_count(config); zone++) {
        if (zone != excluded && train_zone_config(config, zone)->station) count++;
    }
    return count;
}

static uint8_t train_random_station(const TrainConfig *const config, uint32_t *const random, const uint8_t from) {
    const uint8_t count = train_station_count_except(config, from);
    if (count == 0) return from;
    uint8_t remaining = (uint8_t)train_random_below(random, count);
    for (uint8_t zone = 1; zone <= train_zone_count(config); zone++) {
        if (zone == from || !train_zone_config(config, zone)->station) continue;
        if (remaining == 0) return zone;
        remaining--;
    }
    return from;
}

static LocoNetDirection train_random_direction(
    const TrainTimetable *const timetable,
    uint32_t *const random,
    const LocoNetDirection previous
) {
    if (!train_random_chance(random, timetable->reverse_percent)) return previous;
    return previous == LOCONET_DIRECTION_FORWARD ? LOCONET_DIRECTION_REVERSE : LOCONET_DIRECTION_FORWARD;
}

static uint8_t train_random_laps(const TrainTimetable *const timetable, uint32_t *const random) {
    if (!train_random_chance(random, timetable->extra_laps_percent)) return 0;
    return (uint8_t)(1 + train_random_below(random, timetable->extra_laps_max));
}

static TrainPace train_random_pace(const TrainTimetable *const timetable, uint32_t *const random) {
    if (!train_random_chance(random, timetable->pace_percent)) return TRAIN_PACE_REGULAR;
    return train_random_below(random, 2) == 0 ? TRAIN_PACE_LEISURELY : TRAIN_PACE_EXPRESS;
}

static uint16_t train_random_dwell(const TrainTimetable *const timetable, uint32_t *const random) {
    const uint32_t span = (uint32_t)(timetable->dwell_max_s - timetable->dwell_min_s) + 1;
    return (uint16_t)(timetable->dwell_min_s + train_random_below(random, span));
}

TrainTrip train_trip_after(const TrainConfig *const config, uint32_t *const random, const TrainTrip *const previous) {
    const TrainTimetable *const timetable = &config->timetable;
    const uint8_t to = train_random_station(config, random, previous->to);
    const LocoNetDirection direction = train_random_direction(timetable, random, previous->direction);
    const uint8_t laps = train_random_laps(timetable, random);
    const TrainPace pace = train_random_pace(timetable, random);
    const TrainTrip trip = {
        .from = previous->to,
        .to = to,
        .direction = direction,
        .pace = pace,
        .laps = laps,
        .dwell_s = train_random_dwell(timetable, random),
    };
    return trip;
}

static void train_plan_fill(Train *const train) {
    while (train->plan_count < TRAIN_TIMETABLE_LENGTH) {
        const TrainTrip *const last = &train->plan[train->plan_count - 1];
        train->plan[train->plan_count] = train_trip_after(&train->config, &train->random, last);
        train->plan_count++;
    }
}

static TrainTrip train_first_trip(Train *const train, const uint8_t station, const bool departing) {
    if (departing) {
        const TrainTrip arrived = {.to = train->zone, .direction = train->direction};
        TrainTrip trip = train_trip_after(&train->config, &train->random, &arrived);
        trip.dwell_s = 0;
        return trip;
    }
    const TrainTrip trip = {
        .from = TRAIN_NO_ZONE,
        .to = station,
        .direction = train->direction,
        .pace = TRAIN_PACE_REGULAR,
        .laps = 0,
        .dwell_s = 0,
    };
    return trip;
}

void train_plan_build(Train *const train, const bool departing) {
    train_plan_clear(train);
    const uint8_t station = train_station_ahead(&train->config, train->zone, train->direction);
    if (station == TRAIN_NO_ZONE) return;
    train->plan[0] = train_first_trip(train, station, departing);
    train->plan_count = 1;
    if (!train->finishing) train_plan_fill(train);
}

void train_plan_advance(Train *const train) {
    for (uint8_t i = 1; i < train->plan_count; i++) train->plan[i - 1] = train->plan[i];
    train->plan_count--;
    if (train->plan_count > 0) train_plan_fill(train);
}

void train_plan_clear(Train *const train) {
    train->plan_count = 0;
}
