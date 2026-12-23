/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_LIGHTS_H
#define GATEWAY_LIGHTS_H

#include <stdbool.h>
#include <stdint.h>

#include "esp_err.h"
#include "lights.h"

/**
 * @brief Make the lights and their lock ready, with no houses yet, before any task can tick or read them. Call it
 *        before the gateway starts.
 */
void gateway_lights_init(void);

/** @brief Load the board's settings, use the lit buildings of @p village, and start the low-priority task that keeps
 * the WLED board in step. */
esp_err_t gateway_lights_start(const ApiVillageConfig *village);

void gateway_lights_status(ApiLightsStatus *out);

/** @brief What is wrong with the board's settings and today's houses, checked against the board while it is
 * connected, or NULL. */
const char *gateway_lights_problem(const ApiLightsConfig *settings);

/** @brief Use the board's settings with today's houses, once they are saved. */
void gateway_lights_use_settings(const ApiLightsConfig *settings);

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

/**
 * @brief The lights' schedule, run from the gateway task's tick every LIGHTS_TICK_MS: the moments and the weather
 *        schedule. It only decides and marks what is pending, then wakes the outgoing network task when there is
 *        something to send or a reading to make. Takes the lights lock inside the gateway lock.
 */
void gateway_lights_tick(int64_t now_ms);

/** @brief Copy the board's effects into @p out. */
void gateway_lights_effects(LightsEffects *out);

#endif
