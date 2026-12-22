/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_SAVED_H
#define LIGHTS_SAVED_H

#include <stdbool.h>

#include "api_codec.h"
#include "cJSON.h"
#include "lights.h"

#define LIGHTS_SAVED_VERSION 2

/**
 * @brief Read the board's saved settings written by this or an older version. A missing value takes the default the API
 * schema gives it.
 * @param error Receives why the settings can't be used.
 */
bool lights_saved_parse(const char *text, ApiLightsConfig *out, ApiError *error);

/** @brief The settings as JSON text, with their version. The caller frees it; NULL when out of memory. */
char *lights_saved_print(const ApiLightsConfig *config);

/** @brief Bring saved settings of any known version to the current shape. False for a version this firmware doesn't
 * know. */
bool lights_saved_migrate(cJSON *json, ApiError *error);

#endif
