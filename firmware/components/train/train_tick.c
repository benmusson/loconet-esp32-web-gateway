/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stddef.h>

#include "train.h"

#include "train_motion.h"
#include "train_route.h"

typedef void (*TrainTimerAction)(Train *train, int64_t now_ms);

static void train_arriving_timer(Train *const train, const int64_t now_ms) {
    if (train->zone == train->plan[0].to) {
        train_reach_stop(train, now_ms);
    } else {
        train_stall(train);
    }
}

static void train_stall_timer(Train *const train, const int64_t now_ms) {
    (void)now_ms;
    train_stall(train);
}

static const TrainTimerAction train_timer_actions[] = {
    [TRAIN_LOCATING] = train_stall_timer,
    [TRAIN_RUNNING] = train_stall_timer,
    [TRAIN_ARRIVING] = train_arriving_timer,
    [TRAIN_BOARDING] = train_depart,
};

static bool train_tick_timers(Train *const train, const int64_t now_ms) {
    const size_t count = sizeof(train_timer_actions) / sizeof(train_timer_actions[0]);
    const TrainTimerAction action = (size_t)train->state < count ? train_timer_actions[train->state] : NULL;
    if (!action || train->learning || now_ms < train->deadline_ms) return false;
    action(train, now_ms);
    return true;
}

static void train_set_off(Train *const train, const int64_t now_ms) {
    if (train->mode != TRAIN_MODE_TIMETABLE) {
        if (train->zone == TRAIN_NO_ZONE) {
            train_locate(train, train->speed, now_ms);
        } else {
            train_run(train, train->speed, now_ms);
        }
    } else if (train->zone == TRAIN_NO_ZONE) {
        train->direction = LOCONET_DIRECTION_FORWARD;
        train_locate(train, train_pace_speed(&train->config, TRAIN_PACE_LEISURELY), now_ms);
    } else {
        train_begin_timetable(train, now_ms);
    }
}

static bool train_halt_for(Train *const train, const TrainState state, const TrainProblem problem) {
    train_halt(train, state);
    train->problem = problem;
    return true;
}

static bool train_tick_link(Train *const train, const TrainLink link, const int64_t now_ms, TrainOutput *const out) {
    if (train->acquire_requested) {
        train->acquire_requested = false;
        out->acquire = !link.held;
        return false;
    }
    const bool lost = train->was_held && !link.held && !link.acquiring;
    train->was_held = link.held;
    if (train->state == TRAIN_STARTING && link.held) {
        train_set_off(train, now_ms);
        return true;
    }
    if (train->state == TRAIN_STARTING && link.failed)
        return train_halt_for(train, TRAIN_STOPPED, TRAIN_PROBLEM_NO_CONTROL);
    if (lost && (train_moving(train) || train->state == TRAIN_BOARDING)) {
        return train_halt_for(train, TRAIN_STOPPED, TRAIN_PROBLEM_TAKEN_OVER);
    }
    return false;
}

static void train_tick_drive(Train *const train, const TrainLink link, TrainOutput *const out) {
    if (!link.held) {
        train->sent = false;
        return;
    }
    const bool differs = !train->sent
                      || train->sent_speed != train->speed
                      || train->sent_direction != train->direction
                      || train->sent_functions != train->functions;
    if (!differs) return;
    out->drive = true;
    out->speed = train->speed;
    out->direction = train->direction;
    out->functions = train->functions;
    train->sent = true;
    train->sent_speed = train->speed;
    train->sent_direction = train->direction;
    train->sent_functions = train->functions;
}

static bool train_tick_schedule(Train *const train, const int minute, const int64_t now_ms) {
    const bool minute_changed = minute != train->minute;
    train->minute = (int16_t)minute;
    const bool known = train->config.schedule.enabled && minute != TRAIN_MINUTE_UNKNOWN;
    const bool active = known && train_schedule_active_day(&train->config.schedule, minute) != TRAIN_NO_DAY;
    const bool starts = known && train->schedule_known && active && !train->schedule_active;
    const bool stops = known && train->schedule_known && !active && train->schedule_active;
    train->schedule_known = known;
    train->schedule_active = active;
    if (starts && train->state != TRAIN_STALLED) train_start(train);
    if (stops) train_finish(train, true, now_ms);
    return minute_changed || starts || stops;
}

static void train_tick_running_time(Train *const train, const int64_t now_ms) {
    if (train->sent && train->sent_speed > 0 && train->last_tick_ms > 0) {
        train->running_ms += now_ms - train->last_tick_ms;
    }
    train->last_tick_ms = now_ms;
}

static bool train_tick_power(Train *const train, const TrainLink link) {
    const bool running = train_moving(train) || train->state == TRAIN_BOARDING || train->state == TRAIN_STARTING;
    if (!link.power_off || !running) return false;
    train->finishing = false;
    return train_halt_for(train, TRAIN_STALLED, TRAIN_PROBLEM_POWER_OFF);
}

TrainOutput train_tick(Train *const train, const int64_t now_ms, const int minute, const TrainLink link) {
    TrainOutput out = {.changed = false};
    out.changed |= train_tick_power(train, link);
    train_tick_running_time(train, now_ms);
    out.changed |= train_tick_schedule(train, minute, now_ms);
    out.changed |= train_tick_link(train, link, now_ms, &out);
    out.changed |= train_tick_timers(train, now_ms);
    train_tick_drive(train, link, &out);
    return out;
}
