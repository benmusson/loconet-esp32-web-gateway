/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_CLOCK_H
#define TRAIN_CLOCK_H

#include <stdint.h>

#include "api_types.h"
#include "local_clock.h"

#define TRAIN_DAYS_PER_WEEK API_TRAIN_DAYS
#define TRAIN_MINUTES_PER_WEEK (CLOCK_MINUTES_PER_DAY * TRAIN_DAYS_PER_WEEK)

/** @brief The minute of the week, from Monday 00:00, of a day (0 for Monday) and a minute of that day. */
int train_clock_week_minute(int day, int minute_of_day);

#endif
