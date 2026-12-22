/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_CONFIG_H
#define LIGHTS_CONFIG_H

#include <stddef.h>
#include <stdint.h>

#include "api_types.h"

/** @brief The most houses the schema allows, and the most segment ids the gateway looks after. */
#define LIGHTS_HOUSE_LIMIT ((uint8_t)(sizeof(((ApiLightsStatus *)0)->houses) / sizeof(ApiLightsStatusHousesItem)))

/** @brief A building of the village with lights, by its id. */
typedef struct LightsHouse {
    uint16_t building;
    ApiVillageLights lights;
} LightsHouse;

/** @brief The board, the village's location and moments, and the houses in order of their first LED. House i is WLED
 * segment i. */
typedef struct LightsConfig {
    ApiLightsWled wled;
    bool has_location;
    ApiLightsLocation location;
    ApiLightsMoments moments;
    LightsHouse houses[LIGHTS_HOUSE_LIMIT];
    size_t houses_count;
} LightsConfig;

#endif
