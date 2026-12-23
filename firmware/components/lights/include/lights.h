/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_H
#define LIGHTS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "api_types.h"
#include "lights_config.h"
#include "lights_effects.h"
#include "lights_moments.h"
#include "lights_weather.h"

#define LIGHTS_MESSAGE_LIMIT 1428
#define LIGHTS_TICK_MS 100
#define LIGHTS_FIND_MS 3000
#define LIGHTS_TRANSITION 10
#define LIGHTS_NO_PARTY (-1)

typedef enum LightsPending {
    LIGHTS_PENDING_BOUNDS = 1 << 0,
    LIGHTS_PENDING_ON = 1 << 1,
    LIGHTS_PENDING_LOOK = 1 << 2,
    LIGHTS_PENDING_CLEAR = 1 << 3,
} LightsPending;

/** @brief The answer to finding a house or starting a party in it. */
typedef enum LightsHouseResult {
    LIGHTS_HOUSE_STARTED = 0,
    LIGHTS_HOUSE_MISSING,
    LIGHTS_HOUSE_NOT_CONNECTED,
} LightsHouseResult;

/**
 * @brief The village lights: the houses, their switches, the board as last read, the moments, and what still has to
 *        be sent with which fade.
 */
typedef struct Lights {
    LightsConfig config;
    bool village_on;
    bool house_on[LIGHTS_HOUSE_LIMIT];
    bool finding[LIGHTS_HOUSE_LIMIT];
    int64_t find_until_ms[LIGHTS_HOUSE_LIMIT];
    int16_t party_effect[LIGHTS_HOUSE_LIMIT];
    uint8_t pending[LIGHTS_HOUSE_LIMIT];
    uint8_t fade[LIGHTS_HOUSE_LIMIT];
    bool connected;
    ApiLightsBoard board;
    LightsEffects effects;
    LightsMoments moments;
    LightsMomentsClock clock;
    LightsWeather weather;
} Lights;

void lights_default_config(LightsConfig *out);

/**
 * @brief The board in @p settings with the buildings of @p village that have lights, in order of their first LED.
 * @return What is wrong, in words, or NULL.
 */
const char *lights_config_compose(const ApiLightsConfig *settings, const ApiVillageConfig *village, LightsConfig *out);

/** @brief What is wrong with the board's settings on their own, in words, or NULL. */
const char *lights_wled_problem(const ApiLightsWled *wled);

/** @brief Every house and the village on, not connected, with @p seed for the moments' random choices. */
void lights_init(Lights *lights, const LightsConfig *config, uint32_t seed);

/**
 * @brief What is wrong with a composed configuration, in words, or NULL.
 * @param board The board's facts, to check the houses against, or NULL when unknown.
 */
const char *lights_config_problem(const LightsConfig *config, const ApiLightsBoard *board);

/** @brief Use a new configuration. Houses keep their switches by building; new ones are on. */
void lights_configure(Lights *lights, const LightsConfig *config);

/** @brief The board has answered: set every house up again and clear the segments past them. */
void lights_connected(Lights *lights, const ApiLightsBoard *board);

void lights_disconnected(Lights *lights);

void lights_switch(Lights *lights, bool on);

/** @brief Switch the lights of building @p building. False when it has none. */
bool lights_switch_house(Lights *lights, uint16_t building, bool on);

/** @brief Flash the lights of building @p building white for LIGHTS_FIND_MS, then show them as they were. */
LightsHouseResult lights_find(Lights *lights, uint16_t building, int64_t now_ms);

/** @brief Start a party in building @p building now, lit even if it was dark, for the house party's length. */
LightsHouseResult lights_party(Lights *lights, uint16_t building, int64_t now_ms);

/** @brief Run the moments for @p clock. True when a house changed or the status's sky did. */
bool lights_tick_moments(Lights *lights, const LightsMomentsClock *clock);

/**
 * @brief One tick of the lights' schedule: the moments with today's cloud cover filled into @p clock, then the weather
 *        schedule, which may leave a request when @p room says there is room to read it. Only decides and marks
 *        what is pending; returns whether the status changed.
 */
bool lights_tick_schedule(Lights *lights, LightsMomentsClock *clock, LightsWeatherRoom room);

/** @brief Whether the connected board has something to be sent now: a pending segment, or a find that has run out. */
bool lights_due(const Lights *lights, int64_t now_ms);

/**
 * @brief The next message for the board's WebSocket, with as much of what is pending as fits in LIGHTS_MESSAGE_LIMIT
 *        bytes and @p size - 1. Send at most one every LIGHTS_TICK_MS.
 * @return Its length, or 0 when there is nothing to send.
 */
size_t lights_next_message(Lights *lights, int64_t now_ms, char *out, size_t size);

void lights_status(const Lights *lights, ApiLightsStatus *out);

/** @brief Read the body of GET /json/info: WLED's version, LED count and segment limit. */
bool lights_board_parse(const char *text, ApiLightsBoard *out);

#endif
