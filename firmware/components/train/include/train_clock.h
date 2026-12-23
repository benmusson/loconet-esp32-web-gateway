/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_CLOCK_H
#define TRAIN_CLOCK_H

#include <stdint.h>

#include "api_types.h"

#define TRAIN_CLOCK_SIZE 6
#define TRAIN_MINUTES_PER_HOUR 60
#define TRAIN_MINUTES_PER_DAY 1440
#define TRAIN_DAYS_PER_WEEK API_TRAIN_DAYS
#define TRAIN_MINUTES_PER_WEEK (TRAIN_MINUTES_PER_DAY * TRAIN_DAYS_PER_WEEK)

/** @brief The minute of the week, from Monday 00:00, of a day (0 for Monday) and a minute of that day. */
int train_clock_week_minute(int day, int minute_of_day);

/** @brief Write a minute of the day as HH:MM. */
void train_clock_text(int minute, char out[TRAIN_CLOCK_SIZE]);

/** @brief The minute of the day of an HH:MM time, as the API schema checks it. */
uint16_t train_clock_minute(const char *text);

#endif
