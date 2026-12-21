/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef WIFI_MANAGER_SETTINGS_H
#define WIFI_MANAGER_SETTINGS_H

#include <stdbool.h>

#include "esp_err.h"
#include "wifi_manager.h"

typedef struct WifiManagerNetwork {
    char ssid[WIFI_MANAGER_SSID_SIZE];
    char password[WIFI_MANAGER_PASSWORD_SIZE];
} WifiManagerNetwork;

/** @brief What NVS holds. A trial is a saved network that hasn't connected yet, with the one it replaced. */
typedef struct WifiManagerSettings {
    WifiManagerNetwork network;
    WifiManagerNetwork previous;
    char hostname[WIFI_MANAGER_HOSTNAME_SIZE];
    bool trial;
} WifiManagerSettings;

void wifi_manager_settings_load(WifiManagerSettings *out, const char *default_hostname);

esp_err_t wifi_manager_settings_store(const WifiManagerSettings *settings);

#endif
