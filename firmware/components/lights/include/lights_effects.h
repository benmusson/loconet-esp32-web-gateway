/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_EFFECTS_H
#define LIGHTS_EFFECTS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "api_types.h"

#define LIGHTS_EFFECTS_SIZE 3072
#define LIGHTS_EFFECT_NONE (-1)

/** @brief The board's effect names in its order, each ended by a NUL; an effect's id is its position. */
typedef struct LightsEffects {
    char names[LIGHTS_EFFECTS_SIZE];
    size_t size;
    uint16_t count;
} LightsEffects;

/** @brief Where a walk over the effects has got to. */
typedef struct LightsEffectCursor {
    size_t offset;
    uint16_t id;
} LightsEffectCursor;

/** @brief Read the body of GET /json/eff, a JSON array of names. Names past the buffer are left out. */
bool lights_effects_parse(const char *text, LightsEffects *out);

/** @brief The id of the effect called @p name, or LIGHTS_EFFECT_NONE. */
int lights_effect_id(const LightsEffects *effects, const char *name);

/** @brief The next effect worth listing, skipping the board's placeholders RSVD and -. False after the last. */
bool lights_effects_next(const LightsEffects *effects, LightsEffectCursor *cursor, ApiLightsEffect *out);

#endif
