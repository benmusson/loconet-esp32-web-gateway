/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file wifi_manager.h
 * @brief Wi-Fi for a device managed from its own web UI. It joins the saved network, opens a setup
 *        access point when there is none or it can't connect, advertises itself over mDNS, and undoes
 *        a network change that never connects.
 */

#ifndef WIFI_MANAGER_H
#define WIFI_MANAGER_H

#include <stdbool.h>

#include "esp_err.h"

#ifdef __cplusplus
extern "C" {
#endif

#define WIFI_MANAGER_SSID_SIZE 33
#define WIFI_MANAGER_PASSWORD_SIZE 65
#define WIFI_MANAGER_HOSTNAME_SIZE 33
#define WIFI_MANAGER_IP_SIZE 16
/** @brief Failed connection attempts before the setup access point opens, or a change is undone. */
#define WIFI_MANAGER_ATTEMPTS 5

typedef struct WifiManagerConfig {
    /** @brief The setup access point is named this plus the last two MAC bytes, such as "LocoNet-GW-0FF0". */
    const char *access_point_prefix;
    /** @brief The hostname until one is saved. */
    const char *default_hostname;
    /** @brief The mDNS instance name. */
    const char *instance_name;
} WifiManagerConfig;

typedef struct WifiManagerStatus {
    char hostname[WIFI_MANAGER_HOSTNAME_SIZE];
    bool station_configured;
    bool station_connected;
    char station_ssid[WIFI_MANAGER_SSID_SIZE];
    char station_ip[WIFI_MANAGER_IP_SIZE];
    int station_rssi;
    bool access_point_active;
    char access_point_ssid[WIFI_MANAGER_SSID_SIZE];
    char access_point_ip[WIFI_MANAGER_IP_SIZE];
} WifiManagerStatus;

/** @brief Start Wi-Fi and mDNS. NVS, the netif layer and the default event loop must be ready. */
esp_err_t wifi_manager_start(const WifiManagerConfig *config);

void wifi_manager_status(WifiManagerStatus *out);

/** @brief Whether @p hostname is 1 to 32 of a-z, 0-9 and '-', not starting with '-'. */
bool wifi_manager_hostname_valid(const char *hostname);

/**
 * @brief Save new network settings and restart in 1 s. When the new network doesn't connect within
 *        WIFI_MANAGER_ATTEMPTS tries, the previous one is restored and the device restarts again.
 * @param ssid     The network to join.
 * @param password The password, or NULL to keep the saved one.
 * @param hostname The hostname, or NULL to keep the current one.
 * @return ESP_ERR_INVALID_ARG when a value is too long or the hostname is invalid.
 */
esp_err_t wifi_manager_save(const char *ssid, const char *password, const char *hostname);

#ifdef __cplusplus
}
#endif

#endif
