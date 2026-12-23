/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_store.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "esp_log.h"
#include "perf_counters.h"

#define JSON_STORE_WHOLE_KEY "config"
#define JSON_STORE_HEAD_KEY "head"
#define JSON_STORE_PART_SIZE 2048
#define JSON_STORE_PART_LIMIT 32
#define JSON_STORE_KEY_SIZE 8
#define JSON_STORE_SET_A 'a'
#define JSON_STORE_SET_B 'b'

static const char *TAG = "json_store";

typedef struct JsonStoreHead {
    uint8_t version;
    uint8_t set;
    uint8_t parts;
    uint8_t spare;
    uint32_t length;
} JsonStoreHead;

typedef struct JsonStoreParts {
    nvs_handle_t handle;
    JsonStoreHead head;
    uint8_t index;
    size_t length;
    size_t at;
    bool failed;
    char part[JSON_STORE_PART_SIZE];
} JsonStoreParts;

static void json_store_key(char *const out, const uint8_t set, const uint8_t index) {
    snprintf(out, JSON_STORE_KEY_SIZE, "%c%02u", set, (unsigned)index);
}

static bool json_store_head(const nvs_handle_t handle, JsonStoreHead *const out) {
    size_t size = sizeof(*out);
    return nvs_get_blob(handle, JSON_STORE_HEAD_KEY, out, &size) == ESP_OK
        && size == sizeof(*out)
        && (out->set == JSON_STORE_SET_A || out->set == JSON_STORE_SET_B)
        && out->parts <= JSON_STORE_PART_LIMIT;
}

static size_t json_store_read_part(void *const context, char *const buffer, const size_t size) {
    JsonStoreParts *const parts = context;
    if (parts->at == parts->length) {
        if (parts->index >= parts->head.parts) return 0;
        char key[JSON_STORE_KEY_SIZE];
        json_store_key(key, parts->head.set, parts->index++);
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

static bool json_store_read_parts(
    const JsonStore *const store,
    const nvs_handle_t handle,
    void *const out,
    ApiError *const error
) {
    JsonStoreParts *const parts = perf_malloc(PERF_TAG_STORE, sizeof(JsonStoreParts));
    if (!parts) return false;
    *parts = (JsonStoreParts){.handle = handle, .index = 0, .length = 0, .at = 0, .failed = false};
    if (!json_store_head(handle, &parts->head)) {
        perf_free(parts);
        return false;
    }
    ApiCodecReader reader;
    api_codec_reader_init(&reader, json_store_read_part, parts);
    const bool read = api_codec_read_saved(store->saved, &reader, parts->head.version, out, error) && !parts->failed;
    perf_free(parts);
    return read;
}

static char *json_store_read_whole(const nvs_handle_t handle) {
    size_t size = 0;
    const bool text = nvs_get_str(handle, JSON_STORE_WHOLE_KEY, NULL, &size) == ESP_OK;
    if (!text && nvs_get_blob(handle, JSON_STORE_WHOLE_KEY, NULL, &size) != ESP_OK) return NULL;
    char *const whole = perf_malloc(PERF_TAG_STORE, size + 1);
    if (!whole) return NULL;
    const esp_err_t got = text ? nvs_get_str(handle, JSON_STORE_WHOLE_KEY, whole, &size)
                               : nvs_get_blob(handle, JSON_STORE_WHOLE_KEY, whole, &size);
    if (got != ESP_OK) {
        perf_free(whole);
        return NULL;
    }
    whole[size] = '\0';
    return whole;
}

static bool json_store_read(
    const JsonStore *const store,
    const nvs_handle_t handle,
    void *const out,
    ApiError *const error
) {
    JsonStoreHead head;
    if (json_store_head(handle, &head)) return json_store_read_parts(store, handle, out, error);
    char *const whole = json_store_read_whole(handle);
    const bool read = whole && api_codec_parse_saved(store->saved, whole, out, error);
    perf_free(whole);
    return read;
}

bool json_store_load(const JsonStore *const store, void *const out) {
    nvs_handle_t handle;
    ApiError error = {.message = ""};
    bool read = false;
    if (nvs_open_from_partition(store->partition, store->name, NVS_READONLY, &handle) == ESP_OK) {
        read = json_store_read(store, handle, out, &error);
        nvs_close(handle);
    }
    if (!read && error.message[0] != '\0') {
        ESP_LOGW(TAG, "The saved %s settings can't be used (%s); using the defaults", store->name, error.message);
    }
    return read;
}

typedef struct JsonStoreSave {
    nvs_handle_t handle;
    uint8_t set;
    uint8_t index;
    size_t length;
    esp_err_t result;
    char part[JSON_STORE_PART_SIZE];
} JsonStoreSave;

static void json_store_write_part(JsonStoreSave *const save) {
    if (save->length == 0 || save->result != ESP_OK) return;
    if (save->index >= JSON_STORE_PART_LIMIT) {
        save->result = ESP_ERR_NVS_NOT_ENOUGH_SPACE;
        return;
    }
    char key[JSON_STORE_KEY_SIZE];
    json_store_key(key, save->set, save->index++);
    save->result = nvs_set_blob(save->handle, key, save->part, save->length);
    save->length = 0;
}

static bool json_store_take(void *const context, const char *const text, const size_t length) {
    JsonStoreSave *const save = context;
    for (size_t at = 0; at < length && save->result == ESP_OK;) {
        const size_t room = sizeof(save->part) - save->length;
        const size_t taken = length - at < room ? length - at : room;
        memcpy(&save->part[save->length], &text[at], taken);
        save->length += taken;
        at += taken;
        if (save->length == sizeof(save->part)) json_store_write_part(save);
    }
    return save->result == ESP_OK;
}

static void json_store_forget(const nvs_handle_t handle, const JsonStoreHead *const old, const bool had_head) {
    if (had_head) {
        for (uint8_t i = 0; i < old->parts; i++) {
            char key[JSON_STORE_KEY_SIZE];
            json_store_key(key, old->set, i);
            nvs_erase_key(handle, key);
        }
    }
    nvs_erase_key(handle, JSON_STORE_WHOLE_KEY);
    nvs_commit(handle);
}

static esp_err_t json_store_write(JsonStoreSave *const save, const JsonStore *const store, const void *const value) {
    JsonStoreHead old;
    const bool had_head = json_store_head(save->handle, &old);
    save->set = had_head && old.set == JSON_STORE_SET_A ? JSON_STORE_SET_B : JSON_STORE_SET_A;
    const ApiCodecSavedValue saved = {.saved = store->saved, .value = value};
    size_t total = 0;
    const ApiCodecStreamed streamed =
        api_codec_stream(api_codec_write_saved_value, &saved, json_store_take, save, PERF_TAG_STORE, &total);
    if (streamed == API_CODEC_STREAM_NO_MEMORY) return ESP_ERR_NO_MEM;
    const bool written = streamed == API_CODEC_STREAMED;
    const uint32_t length = (uint32_t)total;
    json_store_write_part(save);
    if (save->result == ESP_OK && !written) save->result = ESP_FAIL;
    if (save->result != ESP_OK) return save->result;
    const JsonStoreHead head = {
        .version = (uint8_t)store->saved->version,
        .set = save->set,
        .parts = save->index,
        .spare = 0,
        .length = length,
    };
    esp_err_t result = nvs_set_blob(save->handle, JSON_STORE_HEAD_KEY, &head, sizeof(head));
    if (result == ESP_OK) result = nvs_commit(save->handle);
    if (result == ESP_OK) json_store_forget(save->handle, &old, had_head);
    return result;
}

esp_err_t json_store_save(const JsonStore *const store, const void *const value) {
    JsonStoreSave *const save = perf_malloc(PERF_TAG_STORE, sizeof(JsonStoreSave));
    if (!save) return ESP_ERR_NO_MEM;
    *save = (JsonStoreSave){.index = 0, .length = 0, .result = ESP_OK};
    esp_err_t result = nvs_open_from_partition(store->partition, store->name, NVS_READWRITE, &save->handle);
    if (result == ESP_OK) {
        result = json_store_write(save, store, value);
        nvs_close(save->handle);
    }
    if (result != ESP_OK) ESP_LOGE(TAG, "Saving the %s settings failed: %s", store->name, esp_err_to_name(result));
    perf_free(save);
    return result;
}
