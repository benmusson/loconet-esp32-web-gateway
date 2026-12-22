/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef VILLAGE_SAVED_H
#define VILLAGE_SAVED_H

#include <stdbool.h>

#include "api_codec.h"
#include "cJSON.h"
#include "village.h"

/**
 * @brief The shape of the saved layout. 2 had no track, so it takes the default loop; 3 had no scenery, so the app lays
 *        out its own until scenery is saved; 4 kept each building, piece and zone as an object rather than an array of
 *        its values.
 */
#define VILLAGE_SAVED_VERSION 5

/** @brief The first version that saves its lists packed by village_pack(). */
#define VILLAGE_SAVED_PACKED_VERSION 5

/**
 * @brief The most room one saved layout may take. The village's NVS partition holds 15 pages of 126 entries of 32 bytes
 *        once one page is kept free; a new copy is written before the old one goes, so two copies and their entry
 *        headers must fit at once.
 */
#define VILLAGE_SAVED_MOST 24576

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
