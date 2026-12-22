/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_SUN_H
#define LIGHTS_SUN_H

#include <stdint.h>

#define LIGHTS_SUN_NONE INT32_MIN

/** @brief Days since 1970-01-01 of a date in the proleptic Gregorian calendar. @p month is 1 to 12. */
int32_t lights_sun_day(int year, int month, int day);

/**
 * @brief When the sun sets on day @p day at a place, within about a minute.
 * @param day Days since 1970-01-01.
 * @param latitude Hundredths of a degree, north positive.
 * @param longitude Hundredths of a degree, east positive.
 * @return Minutes from 00:00 UTC that day, which can be below 0 or past 1440 far from Greenwich, or LIGHTS_SUN_NONE
 *         when the sun stays up or down all day.
 */
int32_t lights_sun_set(int32_t day, int32_t latitude, int32_t longitude);

#endif
