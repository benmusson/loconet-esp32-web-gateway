/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_store.h"

#include <stdlib.h>

#include "esp_log.h"
#include "nvs.h"
#include "train_saved.h"

#define TRAIN_STORE_NAMESPACE "train"
#define TRAIN_STORE_KEY "config"

static const char *TAG = "train_store";

static char *train_store_read(void) {
    nvs_handle_t handle;
    if (nvs_open(TRAIN_STORE_NAMESPACE, NVS_READONLY, &handle) != ESP_OK) return NULL;
    size_t size = 0;
    char *text = NULL;
    if (nvs_get_str(handle, TRAIN_STORE_KEY, NULL, &size) == ESP_OK) text = malloc(size);
    if (text && nvs_get_str(handle, TRAIN_STORE_KEY, text, &size) != ESP_OK) {
        free(text);
        text = NULL;
    }
    nvs_close(handle);
    return text;
}

bool train_store_load(TrainConfig *const out) {
    train_default_config(out);
    char *const text = train_store_read();
    if (!text) return false;
    TrainConfig *const saved = malloc(sizeof(TrainConfig));
    ApiError error = {.message = "out of memory"};
    const bool parsed = saved && train_saved_parse(text, saved, &error);
    free(text);
    if (parsed) *out = *saved;
    free(saved);
    if (!parsed) ESP_LOGW(TAG, "Saved train settings can't be used (%s); using the defaults", error.message);
    return parsed;
}

esp_err_t train_store_save(const TrainConfig *const config) {
    char *const text = train_saved_print(config);
    if (!text) return ESP_ERR_NO_MEM;
    nvs_handle_t handle;
    esp_err_t result = nvs_open(TRAIN_STORE_NAMESPACE, NVS_READWRITE, &handle);
    if (result == ESP_OK) {
        result = nvs_set_str(handle, TRAIN_STORE_KEY, text);
        if (result == ESP_OK) result = nvs_commit(handle);
        nvs_close(handle);
    }
    free(text);
    return result;
}
