/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train.h"
#include "train_clock.h"

static bool train_day_holds(const TrainHours *const hours, const int day, const int minute) {
    const ApiTrainDay *const hours_of_day = &hours->days[day];
    if (!hours_of_day->enabled) return false;
    const int open = train_clock_week_minute(day, train_clock_minute(hours_of_day->open));
    const int close_of_day = train_clock_week_minute(day, train_clock_minute(hours_of_day->close));
    const int close = close_of_day < open ? close_of_day + TRAIN_MINUTES_PER_DAY : close_of_day;
    const int next_week = minute + TRAIN_MINUTES_PER_WEEK;
    return (minute >= open && minute < close) || (next_week >= open && next_week < close);
}

int train_hours_day_open(const TrainHours *const hours, const int minute) {
    for (int day = 0; day < TRAIN_DAYS_PER_WEEK; day++) {
        if (train_day_holds(hours, day, minute)) return day;
    }
    return TRAIN_NO_DAY;
}

int train_hours_next_open(const TrainHours *const hours, const int minute) {
    const int today = minute / TRAIN_MINUTES_PER_DAY;
    for (int ahead = 0; ahead <= TRAIN_DAYS_PER_WEEK; ahead++) {
        const ApiTrainDay *const day = &hours->days[(today + ahead) % TRAIN_DAYS_PER_WEEK];
        const int open = train_clock_week_minute(today + ahead, train_clock_minute(day->open));
        if (day->enabled && open > minute) return open % TRAIN_MINUTES_PER_WEEK;
    }
    return TRAIN_MINUTE_UNKNOWN;
}
