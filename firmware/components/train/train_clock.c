/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_clock.h"

int train_clock_week_minute(const int day, const int minute_of_day) {
    return day * CLOCK_MINUTES_PER_DAY + minute_of_day;
}
