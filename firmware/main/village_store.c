/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_store.h"

#include "esp_log.h"
#include "esp_partition.h"
#include "json_store.h"
#include "nvs_flash.h"
#include "village_saved.h"

#define VILLAGE_STORE_PARTITION "village"
#define VILLAGE_STORE_NAMESPACE "village"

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

static bool village_store_check(const void *const value, ApiError *const error) {
    return village_saved_check(value, error);
}

bool village_store_load(VillageConfig *const out) {
    const JsonStore store = {
        .partition = village_store_partition,
        .name = VILLAGE_STORE_NAMESPACE,
        .saved = &village_saved,
        .check = village_store_check,
    };
    const bool loaded = json_store_load(&store, out);
    if (!loaded) village_default_config(out);
    return loaded;
}

esp_err_t village_store_save(const VillageConfig *const config) {
    const JsonStore store = {
        .partition = village_store_partition,
        .name = VILLAGE_STORE_NAMESPACE,
        .saved = &village_saved,
        .check = village_store_check,
    };
    return json_store_save(&store, config);
}
