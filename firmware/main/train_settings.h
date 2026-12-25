/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_SETTINGS_H
#define TRAIN_SETTINGS_H

#include "esp_err.h"
#include "settings.h"
#include "train.h"

/** @brief The train's settings, kept in NVS and handed to the train under the gateway lock once saved. */
extern SettingsResource train_settings;

/** @brief Load the train's settings or take the defaults. */
esp_err_t train_settings_start(void);

/** @brief The settings in use, to start the train with before any other task reads them. */
const TrainConfig *train_settings_config(void);

#endif
