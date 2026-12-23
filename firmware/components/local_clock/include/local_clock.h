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

/** @brief A usable xorshift32 state for @p seed, which may be 0. */
uint32_t xorshift_seed(uint32_t seed);

/** @brief The next xorshift32 value, advancing @p state. */
uint32_t xorshift_next(uint32_t *state);

#endif
