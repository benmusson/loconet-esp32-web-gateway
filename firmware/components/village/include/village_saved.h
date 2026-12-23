/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef VILLAGE_SAVED_H
#define VILLAGE_SAVED_H

#include <stdbool.h>

#include "api_codec.h"
#include "village.h"

/**
 * @brief The shape of the saved layout. 2 had no track, so it takes the default loop; 3 had no scenery, so the app lays
 *        out its own until scenery is saved; 4 kept each building, piece and zone as an object rather than an array of
 *        its values.
 */
#define VILLAGE_SAVED_VERSION 5

/** @brief How the layout is saved: packed by village_pack(). */
extern const ApiCodecSaved village_saved;

/** @brief Whether a read layout can be used; @p error says why not. */
bool village_saved_check(const VillageConfig *config, ApiError *error);

/**
 * @brief The most room one saved layout may take. The village's NVS partition holds 15 pages of 126 entries of 32 bytes
 *        once one page is kept free; a new copy is written before the old one goes, so two copies and their entry
 *        headers must fit at once.
 */
#define VILLAGE_SAVED_MOST 24576

/**
 * @brief Read a layout saved by this or an older version a chunk at a time, unpacking each item of a list that was
 *        saved as an array of its values. A missing value takes the default the API schema gives it.
 * @param version The version it was saved by.
 * @param error Receives why the layout can't be used.
 */
bool village_saved_read(ApiCodecReader *reader, int version, VillageConfig *out, ApiError *error);

/** @brief Read a layout saved as one text, its version in the text; 1 when it has none. */
bool village_saved_parse(const char *text, VillageConfig *out, ApiError *error);

/** @brief Write the layout as JSON a chunk at a time, each item of its lists packed, with its version last. */
bool village_saved_write(const VillageConfig *config, ApiCodecWriter *writer);

/** @brief The layout as one JSON text, as village_saved_write() writes it. The caller frees it; NULL when out of
 * memory. */
char *village_saved_print(const VillageConfig *config);

#endif
