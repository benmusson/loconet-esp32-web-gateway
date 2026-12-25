/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "nvs.h"

#define FAKE_NVS_KEYS 80
#define FAKE_NVS_KEY_SIZE 16
#define FAKE_NVS_BLOB_LIMIT 4096

typedef struct FakeNvsEntry {
    char key[FAKE_NVS_KEY_SIZE];
    uint8_t *data;
    size_t length;
    int text;
} FakeNvsEntry;

static FakeNvsEntry fake_nvs[FAKE_NVS_KEYS];

const char *esp_err_to_name(const esp_err_t error) {
    return error == ESP_OK ? "ESP_OK" : "ESP_FAIL";
}

static FakeNvsEntry *fake_nvs_find(const char *const key) {
    for (size_t i = 0; i < FAKE_NVS_KEYS; i++) {
        if (fake_nvs[i].data && strcmp(fake_nvs[i].key, key) == 0) return &fake_nvs[i];
    }
    return NULL;
}

static void fake_nvs_drop(FakeNvsEntry *const entry) {
    free(entry->data);
    *entry = (FakeNvsEntry){.data = NULL};
}

void fake_nvs_clear(void) {
    for (size_t i = 0; i < FAKE_NVS_KEYS; i++) fake_nvs_drop(&fake_nvs[i]);
}

void fake_nvs_put(const char *const key, const void *const data, const size_t length, const int text) {
    FakeNvsEntry *entry = fake_nvs_find(key);
    if (entry) fake_nvs_drop(entry);
    for (size_t i = 0; !entry && i < FAKE_NVS_KEYS; i++) {
        if (!fake_nvs[i].data) entry = &fake_nvs[i];
    }
    if (!entry) return;
    entry->data = malloc(length + 1);
    if (!entry->data) return;
    memcpy(entry->data, data, length);
    entry->data[length] = '\0';
    entry->length = length;
    entry->text = text;
    strncpy(entry->key, key, FAKE_NVS_KEY_SIZE - 1);
}

esp_err_t nvs_open_from_partition(
    const char *const partition,
    const char *const name,
    const nvs_open_mode_t mode,
    nvs_handle_t *const out
) {
    (void)partition;
    (void)name;
    (void)mode;
    *out = 1;
    return ESP_OK;
}

void nvs_close(const nvs_handle_t handle) {
    (void)handle;
}

static esp_err_t fake_nvs_get(const char *const key, const int text, void *const out, size_t *const length) {
    const FakeNvsEntry *const entry = fake_nvs_find(key);
    if (!entry || entry->text != text) return ESP_ERR_NVS_NOT_FOUND;
    const size_t stored = entry->length + (text ? 1 : 0);
    if (!out) {
        *length = stored;
        return ESP_OK;
    }
    if (*length < stored) return ESP_ERR_NVS_INVALID_LENGTH;
    memcpy(out, entry->data, stored);
    *length = stored;
    return ESP_OK;
}

esp_err_t nvs_get_blob(const nvs_handle_t handle, const char *const key, void *const out, size_t *const length) {
    (void)handle;
    return fake_nvs_get(key, 0, out, length);
}

esp_err_t nvs_get_str(const nvs_handle_t handle, const char *const key, char *const out, size_t *const length) {
    (void)handle;
    return fake_nvs_get(key, 1, out, length);
}

esp_err_t nvs_set_blob(const nvs_handle_t handle, const char *const key, const void *const data, const size_t length) {
    (void)handle;
    if (length > FAKE_NVS_BLOB_LIMIT) return ESP_ERR_NVS_NOT_ENOUGH_SPACE;
    fake_nvs_put(key, data, length, 0);
    return fake_nvs_find(key) ? ESP_OK : ESP_ERR_NVS_NOT_ENOUGH_SPACE;
}

esp_err_t nvs_erase_key(const nvs_handle_t handle, const char *const key) {
    (void)handle;
    FakeNvsEntry *const entry = fake_nvs_find(key);
    if (!entry) return ESP_ERR_NVS_NOT_FOUND;
    fake_nvs_drop(entry);
    return ESP_OK;
}

esp_err_t nvs_commit(const nvs_handle_t handle) {
    (void)handle;
    return ESP_OK;
}
