/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef WLED_EFFECTS_H
#define WLED_EFFECTS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "api_types.h"

#define WLED_EFFECTS_SIZE 3072
#define WLED_EFFECT_NONE (-1)

/** @brief The board's effect names in its order, each ended by a NUL; an effect's id is its position. */
typedef struct WledEffects {
    char names[WLED_EFFECTS_SIZE];
    size_t size;
    uint16_t count;
} WledEffects;

/** @brief Where a walk over the effects has got to. */
typedef struct WledEffectCursor {
    size_t offset;
    uint16_t id;
} WledEffectCursor;

/** @brief Read the body of GET /json/eff, a JSON array of names. Names past the buffer are left out. */
bool wled_effects_parse(const char *text, WledEffects *out);

/** @brief The id of the effect called @p name, or WLED_EFFECT_NONE. */
int wled_effect_id(const WledEffects *effects, const char *name);

/** @brief The next effect worth listing, skipping the board's placeholders RSVD and -. False after the last. */
bool wled_effects_next(const WledEffects *effects, WledEffectCursor *cursor, ApiLightsEffect *out);

#endif
