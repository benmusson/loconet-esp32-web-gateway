/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_store.h"

#include <stdlib.h>

#include "esp_log.h"
#include "lights_saved.h"
#include "nvs.h"

#define LIGHTS_STORE_NAMESPACE "lights"
#define LIGHTS_STORE_KEY "config"

static const char *TAG = "lights_store";

static char *lights_store_read(void) {
    nvs_handle_t handle;
    if (nvs_open(LIGHTS_STORE_NAMESPACE, NVS_READONLY, &handle) != ESP_OK) return NULL;
    size_t size = 0;
    char *text = NULL;
    if (nvs_get_str(handle, LIGHTS_STORE_KEY, NULL, &size) == ESP_OK) text = malloc(size);
    if (text && nvs_get_str(handle, LIGHTS_STORE_KEY, text, &size) != ESP_OK) {
        free(text);
        text = NULL;
    }
    nvs_close(handle);
    return text;
}

bool lights_store_load(ApiLightsConfig *const out) {
    *out = api_lights_config_default;
    char *const text = lights_store_read();
    if (!text) return false;
    ApiLightsConfig *const saved = malloc(sizeof(ApiLightsConfig));
    ApiError error = {.message = "out of memory"};
    const bool parsed = saved && lights_saved_parse(text, saved, &error);
    free(text);
    if (parsed) *out = *saved;
    free(saved);
    if (!parsed) ESP_LOGW(TAG, "Saved lights settings can't be used (%s); using the defaults", error.message);
    return parsed;
}

esp_err_t lights_store_save(const ApiLightsConfig *const config) {
    char *const text = lights_saved_print(config);
    if (!text) return ESP_ERR_NO_MEM;
    nvs_handle_t handle;
    esp_err_t result = nvs_open(LIGHTS_STORE_NAMESPACE, NVS_READWRITE, &handle);
    if (result == ESP_OK) {
        result = nvs_set_str(handle, LIGHTS_STORE_KEY, text);
        if (result == ESP_OK) result = nvs_commit(handle);
        nvs_close(handle);
    }
    free(text);
    return result;
}
