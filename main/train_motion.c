/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_motion.h"

#include "train_plan.h"
#include "train_route.h"

static int64_t train_stall_ms(const Train *const train, const int64_t timeout_ms) {
    const uint8_t regular = train_pace_speed(&train->config, TRAIN_PACE_REGULAR);
    const int64_t scaled = train_scale_ms(timeout_ms, regular, train->speed);
    return scaled > timeout_ms ? scaled : timeout_ms;
}

static int64_t train_zone_stall_ms(const Train *const train) {
    return train_stall_ms(train, (int64_t)train_zone_config(&train->config, train->zone)->timeout_s * TRAIN_MS_PER_S);
}

static int64_t train_lap_stall_ms(const Train *const train) {
    int64_t total_s = 0;
    for (uint8_t i = 0; i < train_zone_count(&train->config); i++) total_s += train->config.zones[i].timeout_s;
    return train_stall_ms(train, total_s * TRAIN_MS_PER_S);
}

void train_halt(Train *const train, const TrainState state) {
    train->crossing_valid = false;
    train->state = state;
    train->speed = 0;
}

void train_set_speed(Train *const train, const uint8_t speed) {
    const uint8_t limited = train_limited_speed(&train->config, speed);
    if (limited != train->speed) train->crossing_valid = false;
    train->speed = limited;
}

void train_run(Train *const train, const uint8_t speed, const int64_t now_ms) {
    train->state = TRAIN_RUNNING;
    train_set_speed(train, speed);
    train->deadline_ms = now_ms + train_zone_stall_ms(train);
}

void train_locate(Train *const train, const uint8_t speed, const int64_t now_ms) {
    train->state = TRAIN_LOCATING;
    train_set_speed(train, speed);
    train->deadline_ms = now_ms + train_lap_stall_ms(train);
}

static uint8_t train_destination_approach_speed(const Train *const train) {
    return train_zone_config(&train->config, train->plan[0].to)->approach_speed;
}

void train_slow_for_destination(Train *const train, const int64_t now_ms) {
    train->state = TRAIN_ARRIVING;
    train_set_speed(train, train_destination_approach_speed(train));
    train->deadline_ms = now_ms + train_zone_stall_ms(train);
}

static void train_stop_in_destination(Train *const train, const int64_t now_ms) {
    train->state = TRAIN_ARRIVING;
    train_set_speed(train, train_destination_approach_speed(train));
    const uint16_t stop_delay_s = train_zone_config(&train->config, train->zone)->stop_delay_s;
    train->deadline_ms = now_ms + (int64_t)stop_delay_s * TRAIN_MS_PER_S;
}

static void train_continue(Train *const train, const int64_t now_ms) {
    if (train->plan_count == 0) {
        train_run(train, train_pace_speed(&train->config, TRAIN_PACE_REGULAR), now_ms);
        return;
    }
    const TrainTrip *const trip = &train->plan[0];
    if (trip->laps == 0 && train_next_zone(train, train->zone) == trip->to) {
        train_slow_for_destination(train, now_ms);
        return;
    }
    train_run(train, train_pace_speed(&train->config, trip->pace), now_ms);
}

void train_begin_timetable(Train *const train, const int64_t now_ms) {
    const bool departing = train->speed == 0 && train_zone_config(&train->config, train->zone)->station;
    train_plan_build(train, departing);
    if (departing) {
        train_depart(train, now_ms);
    } else {
        train_continue(train, now_ms);
    }
}

static void train_reach_destination(Train *const train, const int64_t now_ms) {
    TrainTrip *const trip = &train->plan[0];
    if (trip->laps == 0) {
        train_stop_in_destination(train, now_ms);
        return;
    }
    trip->laps--;
    train_continue(train, now_ms);
}

void train_enter_zone(Train *const train, const int64_t now_ms) {
    if (train->mode != TRAIN_MODE_TIMETABLE) {
        train_run(train, train->speed, now_ms);
    } else if (train->state == TRAIN_LOCATING) {
        train_begin_timetable(train, now_ms);
    } else if (train->plan_count > 0 && train->zone == train->plan[0].to) {
        train_reach_destination(train, now_ms);
    } else {
        train_continue(train, now_ms);
    }
}

void train_depart(Train *const train, const int64_t now_ms) {
    train->direction = train->plan[0].direction;
    train_continue(train, now_ms);
}

void train_reach_stop(Train *const train, const int64_t now_ms) {
    train->trips++;
    if (train->finishing) {
        train_park(train);
        return;
    }
    train_halt(train, TRAIN_BOARDING);
    train_plan_advance(train);
    train->deadline_ms = now_ms + (int64_t)train->plan[0].dwell_s * TRAIN_MS_PER_S;
}

uint32_t train_lights_mask(const Train *const train) {
    const TrainConfig *const config = &train->config;
    return config->has_lights_function ? LOCONET_FUNCTION(config->lights_function) : 0;
}

void train_end_timetable(Train *const train) {
    train->mode = TRAIN_MODE_MANUAL;
    train->finishing = false;
    train_plan_clear(train);
}

void train_park(Train *const train) {
    train_halt(train, train->state == TRAIN_STALLED ? TRAIN_STALLED : TRAIN_STOPPED);
    train_end_timetable(train);
    if (train->finish_lights_off) train->functions &= ~train_lights_mask(train);
    train->finish_lights_off = false;
}

void train_stall(Train *const train) {
    train->finishing = false;
    const bool locating = train->state == TRAIN_LOCATING;
    train_halt(train, TRAIN_STALLED);
    train->problem = locating ? TRAIN_PROBLEM_NOT_FOUND : TRAIN_PROBLEM_STALLED;
    train->problem_zone = train_next_zone(train, train->zone);
}
