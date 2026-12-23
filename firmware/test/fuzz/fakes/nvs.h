/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef NVS_H
#define NVS_H

#include <stddef.h>
#include <stdint.h>

#include "esp_err.h"

typedef uint32_t nvs_handle_t;

typedef enum nvs_open_mode_t {
    NVS_READONLY,
    NVS_READWRITE,
} nvs_open_mode_t;

/** @brief The one namespace the fake keeps, emptied for each input. */
void fake_nvs_clear(void);

/** @brief Keep @p length bytes under @p key, as a string when @p text. */
void fake_nvs_put(const char *key, const void *data, size_t length, int text);

esp_err_t nvs_open_from_partition(const char *partition, const char *name, nvs_open_mode_t mode, nvs_handle_t *out);
void nvs_close(nvs_handle_t handle);
esp_err_t nvs_get_blob(nvs_handle_t handle, const char *key, void *out, size_t *length);
esp_err_t nvs_get_str(nvs_handle_t handle, const char *key, char *out, size_t *length);
esp_err_t nvs_set_blob(nvs_handle_t handle, const char *key, const void *data, size_t length);
esp_err_t nvs_erase_key(nvs_handle_t handle, const char *key);
esp_err_t nvs_commit(nvs_handle_t handle);

#endif
