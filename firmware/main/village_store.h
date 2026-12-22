/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef VILLAGE_STORE_H
#define VILLAGE_STORE_H

#include <stdbool.h>

#include "esp_err.h"
#include "village.h"

/**
 * @brief Open the village's own NVS partition, or the default one on a board whose partition table predates it.
 * Call once, after the default NVS is up.
 */
esp_err_t village_store_start(void);

/** @brief Load the saved layout a blob at a time, or one saved as a single blob by older firmware, or the default. */
bool village_store_load(VillageConfig *out);

/**
 * @brief Save the layout as blobs of 2 KB written one after another as it is encoded, so it is never held whole. The
 *        new blobs go under the other of two sets of keys and a small head names the set when they are all written,
 *        so a save cut short leaves the last layout in place.
 */
esp_err_t village_store_save(const VillageConfig *config);

#endif
