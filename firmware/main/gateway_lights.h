/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_LIGHTS_H
#define GATEWAY_LIGHTS_H

#include <stdbool.h>
#include <stdint.h>

#include "esp_err.h"
#include "lights.h"

/** @brief Load the lights settings and start the low-priority task that keeps the WLED board in step. */
esp_err_t gateway_lights_start(void);

void gateway_lights_status(ApiLightsStatus *out);

void gateway_lights_settings(ApiLightsSettings *out);

/** @brief What is wrong with @p config, checked against the board while it is connected, or NULL. */
const char *gateway_lights_problem(const LightsConfig *config);

/** @brief Save and use a new configuration. */
esp_err_t gateway_lights_configure(const LightsConfig *config);

void gateway_lights_switch(bool on, ApiLightsStatus *out);

/** @brief Switch house @p index, counted from 0. False when there is no such house. */
bool gateway_lights_switch_house(uint8_t index, bool on, ApiLightsStatus *out);

LightsFindResult gateway_lights_find(uint8_t index, ApiLightsStatus *out);

/** @brief A copy of the board's effects. The caller frees it; NULL when out of memory. */
LightsEffects *gateway_lights_effects(void);

#endif
