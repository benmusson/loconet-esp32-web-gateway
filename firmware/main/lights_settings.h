/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_SETTINGS_H
#define LIGHTS_SETTINGS_H

#include "api_types.h"
#include "esp_err.h"
#include "settings.h"

/** @brief The board's settings, kept in NVS, checked against the board and used by the lights once saved. */
extern SettingsResource lights_settings;

/** @brief Load the board's settings or take the defaults. */
esp_err_t lights_settings_start(void);

/** @brief The settings in use, to compose the lights from at start, before any other task reads them. */
const ApiLightsConfig *lights_settings_config(void);

#endif
