/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef SETTINGS_ESP_H
#define SETTINGS_ESP_H

#include <stdbool.h>

#include "esp_err.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "json_store.h"
#include "settings.h"

/** @brief SettingsStore.load over a JsonStore context. */
bool settings_esp_load(void *context, void *out);

/** @brief SettingsStore.save over a JsonStore context. */
bool settings_esp_save(void *context, const void *value);

/** @brief SettingsLock.take over a SemaphoreHandle_t context. */
void settings_esp_take(void *context);

/** @brief SettingsLock.give over a SemaphoreHandle_t context. */
void settings_esp_give(void *context);

/** @brief Create @p lock, the mutex the resource's lock takes, then load the settings or take the defaults. */
esp_err_t settings_esp_start(SettingsResource *resource, SemaphoreHandle_t *lock);

#endif
