/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file lights_weather.h
 * @brief The cloud cover at dusk from Open-Meteo, read at most twice a day: once in the afternoon and once in the hour
 *        before dusk. Each read runs in its own short task over TLS and only while the heap has room for it.
 */

#ifndef LIGHTS_WEATHER_H
#define LIGHTS_WEATHER_H

#include <stdbool.h>
#include <stdint.h>

#include "lights_moments.h"

/** @brief What the weather needs to know for one minute of the moments. */
typedef struct LightsWeatherAsk {
    bool wanted;
    ApiLightsLocation location;
    int32_t day;
    int16_t minute;
    /** @brief Today's dusk without weather, or LIGHTS_MOMENTS_NO_TIME. */
    int16_t dusk;
} LightsWeatherAsk;

/**
 * @brief Read the weather when a reading is due, into @p body, @p size bytes the caller owns. Waits for the reading,
 *        at most a few seconds, so call it from the task that keeps the link to the board, between messages.
 */
void lights_weather_consider(const LightsWeatherAsk *ask, char *body, size_t size);

/** @brief Today's cloud cover at dusk in percent, or LIGHTS_MOMENTS_NO_CLOUD. */
int8_t lights_weather_cloud(int32_t day);

#endif
