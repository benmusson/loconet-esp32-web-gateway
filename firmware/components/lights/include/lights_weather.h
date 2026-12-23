/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file lights_weather.h
 * @brief When the cloud cover at dusk is read: at most twice a day, once in the afternoon and once in the hour before
 *        dusk, each window tried once. The schedule asks; whoever reads the weather takes the request and hands the
 *        reading back, and the next tick uses it.
 */

#ifndef LIGHTS_WEATHER_H
#define LIGHTS_WEATHER_H

#include <stdbool.h>
#include <stdint.h>

#include "api_types.h"

/** @brief A reading the schedule wants: where, and the hour of which day. */
typedef struct LightsWeatherRequest {
    ApiLightsLocation location;
    int32_t day;
    int8_t hour;
} LightsWeatherRequest;

/** @brief The schedule's state, the request waiting to be read and the last reading. */
typedef struct LightsWeather {
    int32_t cloud_day;
    int8_t cloud;
    int32_t afternoon_day;
    int32_t before_dusk_day;
    int16_t last_minute;
    bool asked;
    LightsWeatherRequest request;
} LightsWeather;

/** @brief What the schedule needs to know for one minute of the moments. */
typedef struct LightsWeatherAsk {
    bool wanted;
    ApiLightsLocation location;
    int32_t day;
    int16_t minute;
    /** @brief Today's dusk without weather, or LIGHTS_MOMENTS_NO_TIME. */
    int16_t dusk;
} LightsWeatherAsk;

void lights_weather_init(LightsWeather *weather);

/** @brief Whether the heap has room to read the weather now. */
typedef bool (*LightsWeatherRoom)(void);

/**
 * @brief Ask for a reading when a window opens and @p room says there is room for it; without room the window is
 *        tried again the next minute.
 */
void lights_weather_tick(LightsWeather *weather, const LightsWeatherAsk *ask, LightsWeatherRoom room);

/** @brief Take the waiting request, if there is one. */
bool lights_weather_take(LightsWeather *weather, LightsWeatherRequest *out);

/** @brief Hand back the cloud cover for @p day in percent, or LIGHTS_MOMENTS_NO_CLOUD when the read failed. */
void lights_weather_deliver(LightsWeather *weather, int32_t day, int8_t cloud);

/** @brief The cloud cover at dusk for @p day, or LIGHTS_MOMENTS_NO_CLOUD. */
int8_t lights_weather_cloud(const LightsWeather *weather, int32_t day);

#endif
