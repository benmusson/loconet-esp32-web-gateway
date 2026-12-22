/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef VILLAGE_SAVED_H
#define VILLAGE_SAVED_H

#include <stdbool.h>

#include "api_codec.h"
#include "cJSON.h"
#include "village.h"

/**
 * @brief The shape of the saved layout. 2 had no track, so it takes the default loop; 3 had no scenery, so the app lays
 *        out its own until scenery is saved.
 */
#define VILLAGE_SAVED_VERSION 4

/**
 * @brief Read a layout saved by this or an older version. A missing value takes the default the API schema gives it.
 * @param error Receives why the layout can't be used.
 */
bool village_saved_parse(const char *text, VillageConfig *out, ApiError *error);

/** @brief The layout as JSON text, with its version. The caller frees it; NULL when out of memory. */
char *village_saved_print(const VillageConfig *config);

/** @brief Bring a saved layout of any known version to the current shape. False for a version this firmware doesn't
 * know. */
bool village_saved_migrate(cJSON *json, ApiError *error);

#endif
