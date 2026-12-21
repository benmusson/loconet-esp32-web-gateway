/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "network_time_store.h"

#include <string.h>

#include "nvs.h"

#define NETWORK_TIME_NAMESPACE "network_time"
#define NETWORK_TIME_DEFAULT_SERVER "pool.ntp.org"

void network_time_store_load(NetworkTimeSettings *const out) {
    *out = (NetworkTimeSettings){.network = true};
    strlcpy(out->server, NETWORK_TIME_DEFAULT_SERVER, sizeof(out->server));
    nvs_handle_t handle;
    if (nvs_open(NETWORK_TIME_NAMESPACE, NVS_READONLY, &handle) != ESP_OK) return;
    uint8_t network = 1;
    if (nvs_get_u8(handle, "network", &network) == ESP_OK) out->network = network != 0;
    size_t length = sizeof(out->server);
    if (nvs_get_str(handle, "server", out->server, &length) != ESP_OK) {
        strlcpy(out->server, NETWORK_TIME_DEFAULT_SERVER, sizeof(out->server));
    }
    nvs_close(handle);
}

esp_err_t network_time_store_save(const NetworkTimeSettings *const settings) {
    nvs_handle_t handle;
    esp_err_t result = nvs_open(NETWORK_TIME_NAMESPACE, NVS_READWRITE, &handle);
    if (result != ESP_OK) return result;
    result = nvs_set_u8(handle, "network", settings->network ? 1 : 0);
    if (result == ESP_OK) result = nvs_set_str(handle, "server", settings->server);
    if (result == ESP_OK) result = nvs_commit(handle);
    nvs_close(handle);
    return result;
}
