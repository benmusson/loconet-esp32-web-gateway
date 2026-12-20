#pragma once

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "esp_err.h"

#define WIFI_SSID_MAX      33
#define WIFI_PASS_MAX      65
#define WIFI_HOSTNAME_MAX  33
#define WIFI_DEFAULT_HOSTNAME "loconet-gw"

typedef struct {
    char hostname[WIFI_HOSTNAME_MAX];
    bool sta_configured;
    bool sta_connected;
    char sta_ssid[WIFI_SSID_MAX];
    char sta_ip[16];
    int8_t sta_rssi;
    bool ap_active;
    char ap_ssid[WIFI_SSID_MAX];
    char ap_ip[16];
} wifi_status_t;

/* Start Wi-Fi: joins the saved network, or opens a setup access point if
 * none is saved or the saved one can't be reached. Requires NVS, netif and
 * the default event loop to be initialised. */
void wifi_start(void);

void wifi_get_status(wifi_status_t *status);

/* Save credentials/hostname to NVS and restart shortly after.
 * password == NULL keeps the stored password. */
esp_err_t wifi_save_config(const char *ssid, const char *password, const char *hostname);
