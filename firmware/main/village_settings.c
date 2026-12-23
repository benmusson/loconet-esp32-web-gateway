/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_settings.h"

#include "esp_log.h"
#include "esp_partition.h"
#include "gateway_lights.h"
#include "nvs_flash.h"
#include "perf_counters.h"
#include "settings_esp.h"
#include "village_saved.h"

#define VILLAGE_SETTINGS_PARTITION "village"

static const char *TAG = "village_settings";

static ApiVillageSettings village_reply;
static SemaphoreHandle_t village_lock;
static JsonStore village_store = {.partition = NVS_DEFAULT_PART_NAME, .name = "village", .saved = &village_saved};

static void village_settings_defaults(void *const out) {
    village_default_config(out);
}

static const char *village_settings_problem(const void *const config) {
    return gateway_lights_village_problem(config);
}

static void village_settings_apply(const void *const config) {
    gateway_lights_use_village(config);
}

static bool village_settings_save(void *const context, const void *const value) {
    const int64_t started_us = perf_now_us();
    const bool saved = settings_esp_save(context, value);
    perf_time(PERF_TIMER_VILLAGE_SAVE, started_us);
    return saved;
}

SettingsResource village_settings = {
    .form = &village_saved,
    .store = {.load = settings_esp_load, .save = village_settings_save, .context = &village_store},
    .lock = {.take = settings_esp_take, .give = settings_esp_give, .context = &village_lock},
    .defaults = village_settings_defaults,
    .problem = village_settings_problem,
    .apply = village_settings_apply,
    .reply = &village_reply,
    .saved = &village_reply.saved,
    .config = &village_reply.config,
};

static esp_err_t village_settings_init_own(void) {
    const esp_err_t result = nvs_flash_init_partition(VILLAGE_SETTINGS_PARTITION);
    if (result != ESP_ERR_NVS_NO_FREE_PAGES && result != ESP_ERR_NVS_NEW_VERSION_FOUND) return result;
    ESP_LOGW(TAG, "The village partition's layout changed, erasing it");
    const esp_err_t erased = nvs_flash_erase_partition(VILLAGE_SETTINGS_PARTITION);
    return erased == ESP_OK ? nvs_flash_init_partition(VILLAGE_SETTINGS_PARTITION) : erased;
}

static esp_err_t village_settings_partition(void) {
    const esp_partition_t *const own =
        esp_partition_find_first(ESP_PARTITION_TYPE_DATA, ESP_PARTITION_SUBTYPE_DATA_NVS, VILLAGE_SETTINGS_PARTITION);
    if (!own) {
        ESP_LOGW(TAG, "No village partition; keeping the layout in the default NVS, which has little room");
        return ESP_OK;
    }
    const esp_err_t result = village_settings_init_own();
    if (result == ESP_OK) village_store.partition = VILLAGE_SETTINGS_PARTITION;
    return result;
}

esp_err_t village_settings_start(void) {
    const esp_err_t partition = village_settings_partition();
    const esp_err_t loaded = settings_esp_start(&village_settings, &village_lock);
    if (loaded != ESP_OK) return loaded;
    if (partition != ESP_OK) {
        village_settings_defaults(&village_reply.config);
        village_reply.saved = false;
    }
    const esp_err_t lights = gateway_lights_start(&village_reply.config);
    return partition != ESP_OK ? partition : lights;
}
