/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_H
#define LIGHTS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "api_types.h"
#include "lights_effects.h"

#define LIGHTS_MESSAGE_LIMIT 1428
#define LIGHTS_TICK_MS 100
#define LIGHTS_FIND_MS 3000
#define LIGHTS_TRANSITION 10

/** @brief The houses and the board, in the API's own type. House i is WLED segment i. */
typedef ApiLightsConfig LightsConfig;

typedef ApiLightsHouse LightsHouse;

/** @brief The most houses the schema allows, and the most segment ids the gateway looks after. */
#define LIGHTS_HOUSE_LIMIT ((uint8_t)(sizeof(((LightsConfig *)0)->houses) / sizeof(LightsHouse)))

typedef enum LightsPending {
    LIGHTS_PENDING_BOUNDS = 1 << 0,
    LIGHTS_PENDING_ON = 1 << 1,
    LIGHTS_PENDING_LOOK = 1 << 2,
    LIGHTS_PENDING_CLEAR = 1 << 3,
} LightsPending;

typedef enum LightsFindResult {
    LIGHTS_FIND_STARTED = 0,
    LIGHTS_FIND_NO_HOUSE,
    LIGHTS_FIND_NOT_CONNECTED,
} LightsFindResult;

/** @brief The village lights: the houses, their switches, the board as last read, and what still has to be sent. */
typedef struct Lights {
    LightsConfig config;
    bool village_on;
    bool house_on[LIGHTS_HOUSE_LIMIT];
    bool finding[LIGHTS_HOUSE_LIMIT];
    int64_t find_until_ms[LIGHTS_HOUSE_LIMIT];
    uint8_t pending[LIGHTS_HOUSE_LIMIT];
    bool connected;
    ApiLightsBoard board;
    LightsEffects effects;
} Lights;

void lights_default_config(LightsConfig *out);

/** @brief Every house and the village on, not connected. */
void lights_init(Lights *lights, const LightsConfig *config);

/**
 * @brief What is wrong with a configuration, in words, or NULL.
 * @param board The board's facts, to check the houses against, or NULL when unknown.
 */
const char *lights_config_problem(const LightsConfig *config, const ApiLightsBoard *board);

/** @brief Use a new configuration. Houses keep their switches by position; new ones are on. */
void lights_configure(Lights *lights, const LightsConfig *config);

/** @brief The board has answered: set every house up again and clear the segments past them. */
void lights_connected(Lights *lights, const ApiLightsBoard *board);

void lights_disconnected(Lights *lights);

void lights_switch(Lights *lights, bool on);

/** @brief Switch house @p index, counted from 0. False when there is no such house. */
bool lights_switch_house(Lights *lights, uint8_t index, bool on);

/** @brief Flash house @p index white for LIGHTS_FIND_MS, then show it as it was. */
LightsFindResult lights_find(Lights *lights, uint8_t index, int64_t now_ms);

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
