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

/** @brief Load the saved layout, or the default: no buildings. Returns whether one was saved. */
bool village_store_load(VillageConfig *out);

/** @brief Save the layout as one blob, which can be longer than an NVS string. */
esp_err_t village_store_save(const VillageConfig *config);

#endif
