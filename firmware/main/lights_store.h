/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_STORE_H
#define LIGHTS_STORE_H

#include <stdbool.h>

#include "esp_err.h"
#include "lights.h"

/** @brief Load the saved lights settings, or the defaults. Returns whether they were saved. */
bool lights_store_load(ApiLightsConfig *out);

esp_err_t lights_store_save(const ApiLightsConfig *config);

#endif
