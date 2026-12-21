/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_estimate.h"

#include "train_route.h"

static int64_t train_later(const int64_t base_ms, const int64_t added_ms) {
    if (base_ms == TRAIN_NO_TIME || added_ms == TRAIN_NO_TIME) return TRAIN_NO_TIME;
    return base_ms + added_ms;
}

static int64_t train_remaining_ms(const Train *const train, const int64_t now_ms) {
    const int64_t remaining = train->deadline_ms - now_ms;
    return remaining > 0 ? remaining : 0;
}

static int64_t train_mean_crossing_ms(const Train *const train) {
    int64_t total = 0;
    int64_t count = 0;
    for (uint8_t i = 0; i < train_zone_count(&train->config); i++) {
        if (train->zone_stats[i].average_ms == TRAIN_NO_TIME) continue;
        total += train->zone_stats[i].average_ms;
        count++;
    }
    return count == 0 ? TRAIN_NO_TIME : total / count;
}

static int64_t train_crossing_ms(
    const Train *const train,
    const uint8_t zone,
    const uint8_t speed,
    const int64_t mean
) {
    const int64_t average = train->zone_stats[zone - 1].average_ms;
    const int64_t regular_ms = average == TRAIN_NO_TIME ? mean : average;
    return train_scale_ms(regular_ms, train_pace_speed(&train->config, TRAIN_PACE_REGULAR), speed);
}

static int64_t train_route_ms(
    const Train *const train,
    const TrainTrip *const trip,
    const uint8_t start,
    const int64_t elapsed_ms,
    const int64_t mean
) {
    if (mean == TRAIN_NO_TIME) return TRAIN_NO_TIME;
    const TrainConfig *const config = &train->config;
    const TrainZone *const destination = train_zone_config(config, trip->to);
    const uint8_t pace_speed = train_pace_speed(config, trip->pace);
    const uint8_t approach_speed = train_limited_speed(config, destination->approach_speed);
    const int crossings =
        train_zone_distance(config, start, trip->to, trip->direction) + trip->laps * train_zone_count(config);
    int64_t total = (int64_t)destination->stop_delay_s * TRAIN_MS_PER_S;
    uint8_t zone = start;
    for (int i = 0; i < crossings; i++) {
        const bool entry = i == crossings - 1;
        int64_t crossing = train_crossing_ms(train, zone, entry ? approach_speed : pace_speed, mean);
        if (i == 0) crossing = crossing > elapsed_ms ? crossing - elapsed_ms : 0;
        total += crossing;
        zone = train_zone_ahead(config, zone, trip->direction);
    }
    return total;
}

static int64_t train_time_in_zone_ms(const Train *const train, const int64_t now_ms) {
    const int64_t entered_ms = train->zone_stats[train->zone - 1].entered_ms;
    return entered_ms == TRAIN_NO_TIME ? 0 : now_ms - entered_ms;
}

static TrainTripTimes train_estimate_current(const Train *const train, const int64_t now_ms, const int64_t mean) {
    const TrainTrip *const trip = &train->plan[0];
    TrainTripTimes times = {.departs_in_ms = TRAIN_NO_TIME, .arrives_in_ms = TRAIN_NO_TIME};
    if (train->state == TRAIN_BOARDING) {
        times.departs_in_ms = train_remaining_ms(train, now_ms);
        times.arrives_in_ms = train_later(times.departs_in_ms, train_route_ms(train, trip, train->zone, 0, mean));
    } else if (train->state == TRAIN_ARRIVING && train->zone == trip->to) {
        times.arrives_in_ms = train_remaining_ms(train, now_ms);
    } else if (train_moving(train) && train->zone != TRAIN_NO_ZONE) {
        const int64_t elapsed_ms = train_time_in_zone_ms(train, now_ms);
        times.arrives_in_ms = train_route_ms(train, trip, train->zone, elapsed_ms, mean);
    }
    return times;
}

static TrainTripTimes train_estimate_next(
    const Train *const train,
    const TrainTrip *const trip,
    const TrainTripTimes *const previous,
    const int64_t mean
) {
    const int64_t departs_in_ms = train_later(previous->arrives_in_ms, (int64_t)trip->dwell_s * TRAIN_MS_PER_S);
    const TrainTripTimes times = {
        .departs_in_ms = departs_in_ms,
        .arrives_in_ms = train_later(departs_in_ms, train_route_ms(train, trip, trip->from, 0, mean)),
    };
    return times;
}

void train_estimate_plan(const Train *const train, const int64_t now_ms, TrainTripTimes *const out) {
    if (train->plan_count == 0) return;
    const int64_t mean = train_mean_crossing_ms(train);
    out[0] = train_estimate_current(train, now_ms, mean);
    for (uint8_t i = 1; i < train->plan_count; i++) {
        out[i] = train_estimate_next(train, &train->plan[i], &out[i - 1], mean);
    }
}
