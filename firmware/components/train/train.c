/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train.h"

#include "loco_functions.h"
#include "train_motion.h"
#include "train_plan.h"
#include "train_route.h"
#include "xorshift.h"

static const TrainOutput train_changed = {.changed = true};

static void train_reset_zone_stats(Train *const train) {
    const TrainZoneStats empty = {.entered_ms = TRAIN_NO_TIME, .last_ms = TRAIN_NO_TIME, .average_ms = TRAIN_NO_TIME};
    for (uint8_t i = 0; i < TRAIN_ZONE_LIMIT; i++) train->zone_stats[i] = empty;
}

void train_init(Train *const train, const TrainConfig *const config, const uint32_t seed) {
    *train = (Train){
        .config = *config,
        .state = TRAIN_STOPPED,
        .mode = TRAIN_MODE_MANUAL,
        .direction = LOCONET_DIRECTION_FORWARD,
        .zone = TRAIN_NO_ZONE,
        .random = xorshift_seed(seed),
        .problem = TRAIN_PROBLEM_NONE,
        .minute = TRAIN_MINUTE_UNKNOWN,
    };
    train_reset_zone_stats(train);
}

static bool train_zones_equal(const TrainConfig *const a, const TrainConfig *const b) {
    if (train_zone_count(a) != train_zone_count(b)) return false;
    for (uint8_t i = 0; i < train_zone_count(a); i++) {
        if (a->zones[i].sensor != b->zones[i].sensor) return false;
    }
    return true;
}

TrainOutput train_configure(Train *const train, const TrainConfig *const config) {
    const bool same_zones = train_zones_equal(&train->config, config);
    train->config = *config;
    train->learning = false;
    train_halt(train, TRAIN_STOPPED);
    train_end_timetable(train);
    train->problem = TRAIN_PROBLEM_NONE;
    if (!same_zones) {
        train->zone = TRAIN_NO_ZONE;
        train_reset_zone_stats(train);
    }
    return train_changed;
}

uint8_t train_next_zone(const Train *const train, const uint8_t zone) {
    return train_zone_ahead(&train->config, zone, train->direction);
}

bool train_moving(const Train *const train) {
    return train->state == TRAIN_LOCATING || train->state == TRAIN_RUNNING || train->state == TRAIN_ARRIVING;
}

TrainOutput train_start(Train *const train) {
    train->learning = false;
    train_plan_clear(train);
    train->finishing = false;
    train->mode = TRAIN_MODE_TIMETABLE;
    train->state = TRAIN_STARTING;
    train->problem = TRAIN_PROBLEM_NONE;
    train->functions |= train_lights_mask(&train->config.train);
    train->acquire_requested = true;
    return train_changed;
}

static bool train_runs_to_a_station(const Train *const train) {
    return train->mode == TRAIN_MODE_TIMETABLE && train_moving(train) && train_has_station(&train->config);
}

static void train_finish_at_next_station(Train *const train, const int64_t now_ms) {
    train->finishing = true;
    if (train->plan_count == 0) return;
    train->plan_count = 1;
    if (train->state == TRAIN_ARRIVING) return;
    train->plan[0].to = train_station_ahead(&train->config, train->zone, train->direction);
    train->plan[0].laps = 0;
    if (train_next_zone(train, train->zone) == train->plan[0].to) train_slow_for_destination(train, now_ms);
}

TrainOutput train_finish(Train *const train, const bool lights_off, const int64_t now_ms) {
    train->finish_lights_off = lights_off;
    if (train_runs_to_a_station(train)) {
        train_finish_at_next_station(train, now_ms);
    } else {
        train_park(train);
    }
    return train_changed;
}

TrainOutput train_stop(Train *const train) {
    train->learning = false;
    train_halt(train, TRAIN_STOPPED);
    train_end_timetable(train);
    return train_changed;
}

static void train_take_over(Train *const train) {
    train_end_timetable(train);
    train->problem = TRAIN_PROBLEM_NONE;
    if (train->state == TRAIN_BOARDING) train_halt(train, TRAIN_STOPPED);
    if (train->state == TRAIN_ARRIVING) train->state = TRAIN_STARTING;
}

static void train_turn(Train *const train, const LocoNetDirection direction) {
    if (direction != train->direction) train->crossing_valid = false;
    train->direction = direction;
}

static void train_drive_speed(Train *const train, const uint8_t speed) {
    if (speed == 0) {
        train_halt(train, TRAIN_STOPPED);
        return;
    }
    if (!train_moving(train)) train->state = TRAIN_STARTING;
    train_set_speed(train, speed);
}

TrainOutput train_drive(Train *const train, const TrainDriveRequest *const request) {
    train->functions = loco_functions_replace(train->functions, request->function_mask, request->functions);
    train->acquire_requested = true;
    if (!request->set_speed && !request->set_direction) return train_changed;
    train->learning = false;
    train_take_over(train);
    if (request->set_direction) train_turn(train, request->direction);
    if (request->set_speed) train_drive_speed(train, request->speed);
    return train_changed;
}
