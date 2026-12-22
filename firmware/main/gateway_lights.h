/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_LIGHTS_H
#define GATEWAY_LIGHTS_H

#include <stdbool.h>
#include <stdint.h>

#include "esp_err.h"
#include "lights.h"

/** @brief Load the board's settings, use the lit buildings of @p village, and start the low-priority task that keeps
 * the WLED board in step. */
esp_err_t gateway_lights_start(const ApiVillageConfig *village);

void gateway_lights_status(ApiLightsStatus *out);

void gateway_lights_settings(ApiLightsSettings *out);

/** @brief What is wrong with the board's settings and today's houses, checked against the board while it is
 * connected, or NULL. */
const char *gateway_lights_problem(const ApiLightsConfig *settings);

/** @brief Save and use the board's settings. */
esp_err_t gateway_lights_configure(const ApiLightsConfig *settings);

/** @brief What is wrong with the lights of @p village on today's board, checked against it while it is connected,
 * or NULL. */
const char *gateway_lights_village_problem(const ApiVillageConfig *village);

/** @brief Use the lit buildings of @p village as the houses. They keep their switches by building. */
void gateway_lights_use_village(const ApiVillageConfig *village);

void gateway_lights_switch(bool on, ApiLightsStatus *out);

/** @brief Switch the lights of building @p building. False when it has none. */
bool gateway_lights_switch_house(uint16_t building, bool on, ApiLightsStatus *out);

LightsHouseResult gateway_lights_find(uint16_t building, ApiLightsStatus *out);

/** @brief Start a party in building @p building now. */
LightsHouseResult gateway_lights_party(uint16_t building, ApiLightsStatus *out);

/** @brief A copy of the board's effects. The caller frees it; NULL when out of memory. */
LightsEffects *gateway_lights_effects(void);

#endif
