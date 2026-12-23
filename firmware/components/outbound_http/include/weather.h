/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file weather.h
 * @brief Reads the cloud cover at dusk from Open-Meteo over plain HTTP, when the lights' schedule asks for it.
 */

#ifndef WEATHER_H
#define WEATHER_H

#include <stdbool.h>
#include <stddef.h>

#include "lights_weather.h"

/** @brief Whether the heap has room for the HTTP client a reading needs. */
bool weather_room(void);

/**
 * @brief Read @p request into @p body, @p size bytes the caller owns, waiting at most 2 s at a step. Returns the cloud
 *        cover in percent, or LIGHTS_MOMENTS_NO_CLOUD when the read failed.
 */
int8_t weather_read(const LightsWeatherRequest *request, char *body, size_t size);

#endif
