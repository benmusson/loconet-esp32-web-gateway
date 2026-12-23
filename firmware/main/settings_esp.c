/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "settings_esp.h"

bool settings_esp_load(void *const context, void *const out) {
    return json_store_load(context, out);
}

bool settings_esp_save(void *const context, const void *const value) {
    return json_store_save(context, value) == ESP_OK;
}

void settings_esp_take(void *const context) {
    xSemaphoreTake(*(SemaphoreHandle_t *)context, portMAX_DELAY);
}

void settings_esp_give(void *const context) {
    xSemaphoreGive(*(SemaphoreHandle_t *)context);
}

esp_err_t settings_esp_start(SettingsResource *const resource, SemaphoreHandle_t *const lock) {
    *lock = xSemaphoreCreateMutex();
    if (!*lock) return ESP_ERR_NO_MEM;
    settings_start(resource);
    return ESP_OK;
}
