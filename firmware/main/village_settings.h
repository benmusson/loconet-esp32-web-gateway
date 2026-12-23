/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef VILLAGE_SETTINGS_H
#define VILLAGE_SETTINGS_H

#include "esp_err.h"
#include "settings.h"

/**
 * @brief The village layout, kept in its own NVS partition a 2 KB blob at a time, checked against the lights board and
 *        handed to the lights once saved.
 */
extern SettingsResource village_settings;

/**
 * @brief Open the village's own NVS partition, or the default one on a board whose partition table predates it, load
 *        the layout or take the default, and start the lights with it. Call once, after the default NVS is up.
 */
esp_err_t village_settings_start(void);

#endif
