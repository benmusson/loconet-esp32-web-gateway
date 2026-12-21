/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train.h"
#include "train_clock.h"

static bool train_day_holds(const TrainSchedule *const schedule, const int day, const int minute) {
    const ApiTrainDay *const window = &schedule->days[day];
    if (!window->enabled) return false;
    const int start = train_clock_week_minute(day, train_clock_minute(window->start));
    const int stop_of_day = train_clock_week_minute(day, train_clock_minute(window->stop));
    const int stop = stop_of_day < start ? stop_of_day + TRAIN_MINUTES_PER_DAY : stop_of_day;
    const int next_week = minute + TRAIN_MINUTES_PER_WEEK;
    return (minute >= start && minute < stop) || (next_week >= start && next_week < stop);
}

int train_schedule_active_day(const TrainSchedule *const schedule, const int minute) {
    for (int day = 0; day < TRAIN_DAYS_PER_WEEK; day++) {
        if (train_day_holds(schedule, day, minute)) return day;
    }
    return TRAIN_NO_DAY;
}

int train_schedule_next_start(const TrainSchedule *const schedule, const int minute) {
    const int today = minute / TRAIN_MINUTES_PER_DAY;
    for (int ahead = 0; ahead <= TRAIN_DAYS_PER_WEEK; ahead++) {
        const ApiTrainDay *const day = &schedule->days[(today + ahead) % TRAIN_DAYS_PER_WEEK];
        const int start = train_clock_week_minute(today + ahead, train_clock_minute(day->start));
        if (day->enabled && start > minute) return start % TRAIN_MINUTES_PER_WEEK;
    }
    return TRAIN_MINUTE_UNKNOWN;
}
