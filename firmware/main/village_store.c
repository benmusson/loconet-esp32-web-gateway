/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_store.h"

#include <stdlib.h>
#include <string.h>

#include "esp_log.h"
#include "esp_partition.h"
#include "nvs.h"
#include "nvs_flash.h"
#include "village_saved.h"

#define VILLAGE_STORE_PARTITION "village"
#define VILLAGE_STORE_NAMESPACE "village"
#define VILLAGE_STORE_KEY "config"

static const char *TAG = "village_store";

static const char *village_store_partition = NVS_DEFAULT_PART_NAME;

static esp_err_t village_store_init_own(void) {
    const esp_err_t result = nvs_flash_init_partition(VILLAGE_STORE_PARTITION);
    if (result != ESP_ERR_NVS_NO_FREE_PAGES && result != ESP_ERR_NVS_NEW_VERSION_FOUND) return result;
    ESP_LOGW(TAG, "The village partition's layout changed, erasing it");
    const esp_err_t erased = nvs_flash_erase_partition(VILLAGE_STORE_PARTITION);
    return erased == ESP_OK ? nvs_flash_init_partition(VILLAGE_STORE_PARTITION) : erased;
}

esp_err_t village_store_start(void) {
    const esp_partition_t *const own =
        esp_partition_find_first(ESP_PARTITION_TYPE_DATA, ESP_PARTITION_SUBTYPE_DATA_NVS, VILLAGE_STORE_PARTITION);
    if (!own) {
        ESP_LOGW(TAG, "No village partition; keeping the layout in the default NVS, which has little room");
        return ESP_OK;
    }
    const esp_err_t result = village_store_init_own();
    if (result == ESP_OK) village_store_partition = VILLAGE_STORE_PARTITION;
    return result;
}

static char *village_store_read(void) {
    nvs_handle_t handle;
    if (nvs_open_from_partition(village_store_partition, VILLAGE_STORE_NAMESPACE, NVS_READONLY, &handle) != ESP_OK) {
        return NULL;
    }
    size_t size = 0;
    char *text = NULL;
    if (nvs_get_blob(handle, VILLAGE_STORE_KEY, NULL, &size) == ESP_OK) text = malloc(size + 1);
    if (text && nvs_get_blob(handle, VILLAGE_STORE_KEY, text, &size) == ESP_OK) {
        text[size] = '\0';
    } else {
        free(text);
        text = NULL;
    }
    nvs_close(handle);
    return text;
}

bool village_store_load(VillageConfig *const out) {
    village_default_config(out);
    char *const text = village_store_read();
    if (!text) return false;
    VillageConfig *const saved = malloc(sizeof(VillageConfig));
    ApiError error = {.message = "out of memory"};
    const bool parsed = saved && village_saved_parse(text, saved, &error);
    free(text);
    if (parsed) *out = *saved;
    free(saved);
    if (!parsed) ESP_LOGW(TAG, "The saved village can't be used (%s); starting with none", error.message);
    return parsed;
}

esp_err_t village_store_save(const VillageConfig *const config) {
    char *const text = village_saved_print(config);
    if (!text) return ESP_ERR_NO_MEM;
    nvs_handle_t handle;
    esp_err_t result =
        nvs_open_from_partition(village_store_partition, VILLAGE_STORE_NAMESPACE, NVS_READWRITE, &handle);
    if (result == ESP_OK) {
        result = nvs_set_blob(handle, VILLAGE_STORE_KEY, text, strlen(text));
        if (result == ESP_OK) result = nvs_commit(handle);
        nvs_close(handle);
    }
    if (result != ESP_OK) ESP_LOGE(TAG, "Saving %u bytes failed: %s", (unsigned)strlen(text), esp_err_to_name(result));
    free(text);
    return result;
}
