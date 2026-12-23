/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LOCAL_CLOCK_H
#define LOCAL_CLOCK_H

#include <stdint.h>

#define CLOCK_MINUTES_PER_HOUR 60
#define CLOCK_MINUTES_PER_DAY 1440
#define CLOCK_TEXT_SIZE 6

/** @brief The minute of the day of an HH:MM time, as the API schema checks it. */
int clock_minute(const char *text);

/** @brief Write a minute of the day, or of the week, as HH:MM. */
void clock_text(int minute, char out[CLOCK_TEXT_SIZE]);

#endif
