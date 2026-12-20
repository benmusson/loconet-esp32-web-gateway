/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "wifi_manager_settings.h"

#include <string.h>

#include "nvs.h"

#define WIFI_MANAGER_NAMESPACE "wifi_manager"

static void wifi_manager_read_text(
    const nvs_handle_t handle,
    const char *const key,
    char *const out,
    const size_t size,
    const char *const fallback
) {
    size_t length = size;
    if (nvs_get_str(handle, key, out, &length) != ESP_OK) {
        strlcpy(out, fallback, size);
    }
}

void wifi_manager_settings_load(WifiManagerSettings *const out, const char *const default_hostname) {
    *out = (WifiManagerSettings){.trial = false};
    strlcpy(out->hostname, default_hostname, sizeof(out->hostname));
    nvs_handle_t handle;
    if (nvs_open(WIFI_MANAGER_NAMESPACE, NVS_READONLY, &handle) != ESP_OK) {
        return;
    }
    wifi_manager_read_text(handle, "ssid", out->network.ssid, sizeof(out->network.ssid), "");
    wifi_manager_read_text(handle, "password", out->network.password, sizeof(out->network.password), "");
    wifi_manager_read_text(handle, "prev_ssid", out->previous.ssid, sizeof(out->previous.ssid), "");
    wifi_manager_read_text(handle, "prev_password", out->previous.password, sizeof(out->previous.password), "");
    wifi_manager_read_text(handle, "hostname", out->hostname, sizeof(out->hostname), default_hostname);
    uint8_t trial = 0;
    nvs_get_u8(handle, "trial", &trial);
    out->trial = trial != 0 && out->previous.ssid[0] != '\0';
    nvs_close(handle);
}

esp_err_t wifi_manager_settings_store(const WifiManagerSettings *const settings) {
    nvs_handle_t handle;
    esp_err_t result = nvs_open(WIFI_MANAGER_NAMESPACE, NVS_READWRITE, &handle);
    if (result != ESP_OK) {
        return result;
    }
    result = nvs_set_str(handle, "ssid", settings->network.ssid);
    if (result == ESP_OK) {
        result = nvs_set_str(handle, "password", settings->network.password);
    }
    if (result == ESP_OK) {
        result = nvs_set_str(handle, "prev_ssid", settings->previous.ssid);
    }
    if (result == ESP_OK) {
        result = nvs_set_str(handle, "prev_password", settings->previous.password);
    }
    if (result == ESP_OK) {
        result = nvs_set_str(handle, "hostname", settings->hostname);
    }
    if (result == ESP_OK) {
        result = nvs_set_u8(handle, "trial", settings->trial ? 1 : 0);
    }
    if (result == ESP_OK) {
        result = nvs_commit(handle);
    }
    nvs_close(handle);
    return result;
}
