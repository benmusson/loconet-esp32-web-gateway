/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_store.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "esp_log.h"
#include "esp_partition.h"
#include "nvs.h"
#include "nvs_flash.h"
#include "village_saved.h"

#define VILLAGE_STORE_PARTITION "village"
#define VILLAGE_STORE_NAMESPACE "village"
#define VILLAGE_STORE_WHOLE_KEY "config"
#define VILLAGE_STORE_HEAD_KEY "head"
#define VILLAGE_STORE_PART_SIZE 2048
#define VILLAGE_STORE_PART_LIMIT 32
#define VILLAGE_STORE_KEY_SIZE 8
#define VILLAGE_STORE_SET_A 'a'
#define VILLAGE_STORE_SET_B 'b'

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

typedef struct VillageStoreHead {
    uint8_t version;
    uint8_t set;
    uint8_t parts;
    uint8_t spare;
    uint32_t length;
} VillageStoreHead;

typedef struct VillageStoreParts {
    nvs_handle_t handle;
    VillageStoreHead head;
    uint8_t index;
    size_t length;
    size_t at;
    bool failed;
    char part[VILLAGE_STORE_PART_SIZE];
} VillageStoreParts;

static void village_store_key(char *const out, const uint8_t set, const uint8_t index) {
    snprintf(out, VILLAGE_STORE_KEY_SIZE, "%c%02u", set, (unsigned)index);
}

static bool village_store_head(const nvs_handle_t handle, VillageStoreHead *const out) {
    size_t size = sizeof(*out);
    return nvs_get_blob(handle, VILLAGE_STORE_HEAD_KEY, out, &size) == ESP_OK
        && size == sizeof(*out)
        && (out->set == VILLAGE_STORE_SET_A || out->set == VILLAGE_STORE_SET_B)
        && out->parts <= VILLAGE_STORE_PART_LIMIT;
}

static size_t village_store_read_part(void *const context, char *const buffer, const size_t size) {
    VillageStoreParts *const parts = context;
    if (parts->at == parts->length) {
        if (parts->index >= parts->head.parts) return 0;
        char key[VILLAGE_STORE_KEY_SIZE];
        village_store_key(key, parts->head.set, parts->index++);
        size_t length = sizeof(parts->part);
        if (nvs_get_blob(parts->handle, key, parts->part, &length) != ESP_OK) {
            parts->failed = true;
            return 0;
        }
        parts->length = length;
        parts->at = 0;
    }
    const size_t taken = size < parts->length - parts->at ? size : parts->length - parts->at;
    memcpy(buffer, &parts->part[parts->at], taken);
    parts->at += taken;
    return taken;
}

static bool village_store_read_parts(const nvs_handle_t handle, VillageConfig *const out, ApiError *const error) {
    VillageStoreParts *const parts = malloc(sizeof(VillageStoreParts));
    if (!parts) return false;
    *parts = (VillageStoreParts){.handle = handle, .index = 0, .length = 0, .at = 0, .failed = false};
    if (!village_store_head(handle, &parts->head)) {
        free(parts);
        return false;
    }
    ApiCodecReader reader;
    api_codec_reader_init(&reader, village_store_read_part, parts);
    const bool read = village_saved_read(&reader, parts->head.version, out, error) && !parts->failed;
    free(parts);
    return read;
}

static bool village_store_read_whole(const nvs_handle_t handle, VillageConfig *const out, ApiError *const error) {
    size_t size = 0;
    if (nvs_get_blob(handle, VILLAGE_STORE_WHOLE_KEY, NULL, &size) != ESP_OK) return false;
    char *const text = malloc(size + 1);
    if (!text) return false;
    const bool got = nvs_get_blob(handle, VILLAGE_STORE_WHOLE_KEY, text, &size) == ESP_OK;
    text[got ? size : 0] = '\0';
    const bool read = got && village_saved_parse(text, out, error);
    free(text);
    return read;
}

bool village_store_load(VillageConfig *const out) {
    nvs_handle_t handle;
    ApiError error = {.message = "out of memory"};
    bool read = false;
    if (nvs_open_from_partition(village_store_partition, VILLAGE_STORE_NAMESPACE, NVS_READONLY, &handle) == ESP_OK) {
        VillageStoreHead head;
        read = village_store_head(handle, &head) ? village_store_read_parts(handle, out, &error)
                                                 : village_store_read_whole(handle, out, &error);
        nvs_close(handle);
    }
    if (!read) village_default_config(out);
    if (!read && strcmp(error.message, "out of memory") != 0) {
        ESP_LOGW(TAG, "The saved village can't be used (%s); starting with none", error.message);
    }
    return read;
}

typedef struct VillageStoreSave {
    nvs_handle_t handle;
    uint8_t set;
    uint8_t index;
    size_t length;
    esp_err_t result;
    char part[VILLAGE_STORE_PART_SIZE];
} VillageStoreSave;

static void village_store_write_part(VillageStoreSave *const save) {
    if (save->length == 0 || save->result != ESP_OK) return;
    if (save->index >= VILLAGE_STORE_PART_LIMIT) {
        save->result = ESP_ERR_NVS_NOT_ENOUGH_SPACE;
        return;
    }
    char key[VILLAGE_STORE_KEY_SIZE];
    village_store_key(key, save->set, save->index++);
    save->result = nvs_set_blob(save->handle, key, save->part, save->length);
    save->length = 0;
}

static bool village_store_take(void *const context, const char *const text, const size_t length) {
    VillageStoreSave *const save = context;
    for (size_t at = 0; at < length && save->result == ESP_OK;) {
        const size_t room = sizeof(save->part) - save->length;
        const size_t taken = length - at < room ? length - at : room;
        memcpy(&save->part[save->length], &text[at], taken);
        save->length += taken;
        at += taken;
        if (save->length == sizeof(save->part)) village_store_write_part(save);
    }
    return save->result == ESP_OK;
}

static void village_store_forget(const nvs_handle_t handle, const VillageStoreHead *const old, const bool had_head) {
    if (had_head) {
        for (uint8_t i = 0; i < old->parts; i++) {
            char key[VILLAGE_STORE_KEY_SIZE];
            village_store_key(key, old->set, i);
            nvs_erase_key(handle, key);
        }
    }
    nvs_erase_key(handle, VILLAGE_STORE_WHOLE_KEY);
    nvs_commit(handle);
}

static esp_err_t village_store_write(VillageStoreSave *const save, const VillageConfig *const config) {
    VillageStoreHead old;
    const bool had_head = village_store_head(save->handle, &old);
    save->set = had_head && old.set == VILLAGE_STORE_SET_A ? VILLAGE_STORE_SET_B : VILLAGE_STORE_SET_A;
    ApiCodecWriter *const writer = malloc(sizeof(ApiCodecWriter));
    if (!writer) return ESP_ERR_NO_MEM;
    api_codec_writer_init(writer, village_store_take, save);
    const bool written = village_saved_write(config, writer);
    const uint32_t length = (uint32_t)writer->total;
    free(writer);
    village_store_write_part(save);
    if (save->result == ESP_OK && !written) save->result = ESP_FAIL;
    if (save->result != ESP_OK) return save->result;
    const VillageStoreHead head = {
        .version = VILLAGE_SAVED_VERSION,
        .set = save->set,
        .parts = save->index,
        .spare = 0,
        .length = length,
    };
    esp_err_t result = nvs_set_blob(save->handle, VILLAGE_STORE_HEAD_KEY, &head, sizeof(head));
    if (result == ESP_OK) result = nvs_commit(save->handle);
    if (result == ESP_OK) village_store_forget(save->handle, &old, had_head);
    return result;
}

esp_err_t village_store_save(const VillageConfig *const config) {
    VillageStoreSave *const save = malloc(sizeof(VillageStoreSave));
    if (!save) return ESP_ERR_NO_MEM;
    *save = (VillageStoreSave){.index = 0, .length = 0, .result = ESP_OK};
    esp_err_t result =
        nvs_open_from_partition(village_store_partition, VILLAGE_STORE_NAMESPACE, NVS_READWRITE, &save->handle);
    if (result == ESP_OK) {
        result = village_store_write(save, config);
        nvs_close(save->handle);
    }
    if (result != ESP_OK) ESP_LOGE(TAG, "Saving the village failed: %s", esp_err_to_name(result));
    free(save);
    return result;
}
