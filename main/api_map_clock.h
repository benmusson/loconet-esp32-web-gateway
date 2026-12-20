/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_CLOCK_H
#define API_MAP_CLOCK_H

#include <stdint.h>

#define API_MAP_CLOCK_SIZE 6

/** @brief Write a minute of the day as HH:MM. */
void api_map_clock_text(int minute, char out[API_MAP_CLOCK_SIZE]);

/** @brief The minute of the day of an HH:MM time the codec has checked. */
uint16_t api_map_clock_minute(const char *text);

#endif
