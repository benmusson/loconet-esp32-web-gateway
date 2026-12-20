/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "wifi_manager.h"

#include <stdio.h>
#include <string.h>

#include "esp_event.h"
#include "esp_log.h"
#include "esp_mac.h"
#include "esp_netif.h"
#include "esp_system.h"
#include "esp_timer.h"
#include "esp_wifi.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "mdns.h"
#include "wifi_manager_settings.h"

#define WIFI_MANAGER_RETRY_STEP_MS 1000
#define WIFI_MANAGER_RETRY_MAX_MS 10000
#define WIFI_MANAGER_RESTART_DELAY_US (1000 * 1000)
#define WIFI_MANAGER_ACCESS_POINT_CHANNEL 1
#define WIFI_MANAGER_ACCESS_POINT_CLIENTS 4
#define WIFI_MANAGER_HTTP_PORT 80

static const char *TAG = "wifi_manager";

typedef struct WifiManager {
    WifiManagerConfig config;
    WifiManagerSettings settings;
    WifiManagerStatus status;
    esp_netif_t *station;
    esp_netif_t *access_point;
    esp_timer_handle_t retry_timer;
    esp_timer_handle_t restart_timer;
    SemaphoreHandle_t lock;
    int failures;
} WifiManager;

static WifiManager wifi_manager;

static void wifi_manager_retry(void *const argument) {
    (void)argument;
    esp_wifi_connect();
}

static void wifi_manager_restart(void *const argument) {
    (void)argument;
    esp_restart();
}

static void wifi_manager_restart_soon(void) {
    esp_timer_stop(wifi_manager.restart_timer);
    esp_timer_start_once(wifi_manager.restart_timer, WIFI_MANAGER_RESTART_DELAY_US);
}

static void wifi_manager_open_access_point(void) {
    if (wifi_manager.status.access_point_active) {
        return;
    }
    uint8_t mac[6];
    esp_read_mac(mac, ESP_MAC_WIFI_SOFTAP);
    WifiManagerStatus *const status = &wifi_manager.status;
    snprintf(
        status->access_point_ssid,
        sizeof(status->access_point_ssid),
        "%s%02X%02X",
        wifi_manager.config.access_point_prefix,
        mac[4],
        mac[5]
    );
    const wifi_ap_config_t access_point = {
        .ssid_len = (uint8_t)strlen(status->access_point_ssid),
        .channel = WIFI_MANAGER_ACCESS_POINT_CHANNEL,
        .max_connection = WIFI_MANAGER_ACCESS_POINT_CLIENTS,
        .authmode = WIFI_AUTH_OPEN,
    };
    wifi_config_t config = {.ap = access_point};
    strlcpy((char *)config.ap.ssid, status->access_point_ssid, sizeof(config.ap.ssid));
    esp_wifi_set_mode(status->station_configured ? WIFI_MODE_APSTA : WIFI_MODE_AP);
    esp_wifi_set_config(WIFI_IF_AP, &config);
    esp_netif_ip_info_t ip;
    esp_netif_get_ip_info(wifi_manager.access_point, &ip);
    snprintf(status->access_point_ip, sizeof(status->access_point_ip), IPSTR, IP2STR(&ip.ip));
    status->access_point_active = true;
    ESP_LOGW(TAG, "Setup access point \"%s\" open at http://%s/", status->access_point_ssid, status->access_point_ip);
}

static void wifi_manager_close_access_point(void) {
    if (!wifi_manager.status.access_point_active) {
        return;
    }
    esp_wifi_set_mode(WIFI_MODE_STA);
    wifi_manager.status.access_point_active = false;
    wifi_manager.status.access_point_ip[0] = '\0';
    ESP_LOGI(TAG, "Setup access point closed");
}

static void wifi_manager_undo_trial(void) {
    WifiManagerSettings *const settings = &wifi_manager.settings;
    ESP_LOGE(TAG, "Couldn't join \"%s\"; going back to \"%s\"", settings->network.ssid, settings->previous.ssid);
    settings->network = settings->previous;
    settings->trial = false;
    wifi_manager_settings_store(settings);
    wifi_manager_restart_soon();
}

static int wifi_manager_retry_delay_ms(void) {
    const int delay_ms = wifi_manager.failures * WIFI_MANAGER_RETRY_STEP_MS;
    return delay_ms < WIFI_MANAGER_RETRY_MAX_MS ? delay_ms : WIFI_MANAGER_RETRY_MAX_MS;
}

static void wifi_manager_disconnected(const wifi_event_sta_disconnected_t *const event) {
    xSemaphoreTake(wifi_manager.lock, portMAX_DELAY);
    wifi_manager.status.station_connected = false;
    wifi_manager.status.station_ip[0] = '\0';
    wifi_manager.failures++;
    const bool given_up = wifi_manager.failures >= WIFI_MANAGER_ATTEMPTS;
    const bool undo = given_up && wifi_manager.settings.trial;
    if (given_up && !undo) {
        wifi_manager_open_access_point();
    }
    xSemaphoreGive(wifi_manager.lock);
    if (undo) {
        wifi_manager_undo_trial();
        return;
    }
    const int delay_ms = wifi_manager_retry_delay_ms();
    ESP_LOGW(TAG, "Disconnected (reason %d), retry %d in %d ms", event->reason, wifi_manager.failures, delay_ms);
    esp_timer_stop(wifi_manager.retry_timer);
    esp_timer_start_once(wifi_manager.retry_timer, (uint64_t)delay_ms * 1000);
}

static void wifi_manager_on_wifi_event(
    void *const argument,
    const esp_event_base_t base,
    const int32_t id,
    void *const data
) {
    (void)argument;
    (void)base;
    if (id == WIFI_EVENT_STA_START) {
        esp_wifi_connect();
    }
    if (id == WIFI_EVENT_STA_DISCONNECTED) {
        wifi_manager_disconnected(data);
    }
}

static void wifi_manager_confirm_trial(void) {
    if (!wifi_manager.settings.trial) {
        return;
    }
    wifi_manager.settings.trial = false;
    wifi_manager_settings_store(&wifi_manager.settings);
    ESP_LOGI(TAG, "New network settings confirmed");
}

static void wifi_manager_on_got_ip(
    void *const argument,
    const esp_event_base_t base,
    const int32_t id,
    void *const data
) {
    (void)argument;
    (void)base;
    (void)id;
    const ip_event_got_ip_t *const event = data;
    WifiManagerStatus *const status = &wifi_manager.status;
    xSemaphoreTake(wifi_manager.lock, portMAX_DELAY);
    wifi_manager.failures = 0;
    status->station_connected = true;
    snprintf(status->station_ip, sizeof(status->station_ip), IPSTR, IP2STR(&event->ip_info.ip));
    wifi_manager_close_access_point();
    xSemaphoreGive(wifi_manager.lock);
    wifi_manager_confirm_trial();
    ESP_LOGI(
        TAG,
        "Joined \"%s\": http://%s/ or http://%s.local/",
        status->station_ssid,
        status->station_ip,
        status->hostname
    );
}

static esp_err_t wifi_manager_create_timers(void) {
    const esp_timer_create_args_t retry = {.callback = wifi_manager_retry, .name = "wifi_retry"};
    const esp_timer_create_args_t restart = {.callback = wifi_manager_restart, .name = "wifi_restart"};
    const esp_err_t result = esp_timer_create(&retry, &wifi_manager.retry_timer);
    return result == ESP_OK ? esp_timer_create(&restart, &wifi_manager.restart_timer) : result;
}

static esp_err_t wifi_manager_join(void) {
    const wifi_sta_config_t station = {
        .threshold.authmode = WIFI_AUTH_OPEN,
        .sae_pwe_h2e = WPA3_SAE_PWE_BOTH,
    };
    wifi_config_t config = {.sta = station};
    strlcpy((char *)config.sta.ssid, wifi_manager.settings.network.ssid, sizeof(config.sta.ssid));
    strlcpy((char *)config.sta.password, wifi_manager.settings.network.password, sizeof(config.sta.password));
    const esp_err_t result = esp_wifi_set_mode(WIFI_MODE_STA);
    ESP_LOGI(TAG, "Joining \"%s\" as %s", wifi_manager.settings.network.ssid, wifi_manager.status.hostname);
    return result == ESP_OK ? esp_wifi_set_config(WIFI_IF_STA, &config) : result;
}

static esp_err_t wifi_manager_start_mdns(void) {
    const esp_err_t result = mdns_init();
    if (result != ESP_OK) {
        return result;
    }
    mdns_hostname_set(wifi_manager.status.hostname);
    mdns_instance_name_set(wifi_manager.config.instance_name);
    return mdns_service_add(NULL, "_http", "_tcp", WIFI_MANAGER_HTTP_PORT, NULL, 0);
}

static void wifi_manager_init_status(void) {
    WifiManagerStatus *const status = &wifi_manager.status;
    strlcpy(status->hostname, wifi_manager.settings.hostname, sizeof(status->hostname));
    strlcpy(status->station_ssid, wifi_manager.settings.network.ssid, sizeof(status->station_ssid));
    status->station_configured = status->station_ssid[0] != '\0';
}

static esp_err_t wifi_manager_init_driver(void) {
    wifi_manager.station = esp_netif_create_default_wifi_sta();
    wifi_manager.access_point = esp_netif_create_default_wifi_ap();
    esp_netif_set_hostname(wifi_manager.station, wifi_manager.status.hostname);
    const wifi_init_config_t config = WIFI_INIT_CONFIG_DEFAULT();
    esp_err_t result = esp_wifi_init(&config);
    if (result == ESP_OK) {
        result = esp_wifi_set_storage(WIFI_STORAGE_RAM);
    }
    if (result == ESP_OK) {
        result = esp_event_handler_register(WIFI_EVENT, ESP_EVENT_ANY_ID, wifi_manager_on_wifi_event, NULL);
    }
    if (result == ESP_OK) {
        result = esp_event_handler_register(IP_EVENT, IP_EVENT_STA_GOT_IP, wifi_manager_on_got_ip, NULL);
    }
    return result;
}

esp_err_t wifi_manager_start(const WifiManagerConfig *const config) {
    wifi_manager.config = *config;
    wifi_manager.lock = xSemaphoreCreateMutex();
    if (!wifi_manager.lock) {
        return ESP_ERR_NO_MEM;
    }
    wifi_manager_settings_load(&wifi_manager.settings, config->default_hostname);
    wifi_manager_init_status();
    esp_err_t result = wifi_manager_create_timers();
    if (result == ESP_OK) {
        result = wifi_manager_init_driver();
    }
    if (result != ESP_OK) {
        return result;
    }
    if (wifi_manager.status.station_configured) {
        result = wifi_manager_join();
    } else {
        ESP_LOGW(TAG, "No network saved");
        wifi_manager_open_access_point();
    }
    if (result == ESP_OK) {
        result = esp_wifi_start();
    }
    return result == ESP_OK ? wifi_manager_start_mdns() : result;
}

void wifi_manager_status(WifiManagerStatus *const out) {
    xSemaphoreTake(wifi_manager.lock, portMAX_DELAY);
    *out = wifi_manager.status;
    xSemaphoreGive(wifi_manager.lock);
    wifi_ap_record_t access_point;
    const bool signal_known = out->station_connected && esp_wifi_sta_get_ap_info(&access_point) == ESP_OK;
    out->station_rssi = signal_known ? access_point.rssi : 0;
}

bool wifi_manager_hostname_valid(const char *const hostname) {
    const size_t length = strlen(hostname);
    if (length == 0 || length >= WIFI_MANAGER_HOSTNAME_SIZE || hostname[0] == '-') {
        return false;
    }
    for (size_t i = 0; i < length; i++) {
        const char c = hostname[i];
        const bool allowed = (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '-';
        if (!allowed) {
            return false;
        }
    }
    return true;
}

static bool wifi_manager_save_valid(const char *const ssid, const char *const password, const char *const hostname) {
    const size_t ssid_length = strlen(ssid);
    if (ssid_length == 0 || ssid_length >= WIFI_MANAGER_SSID_SIZE) {
        return false;
    }
    if (password && strlen(password) >= WIFI_MANAGER_PASSWORD_SIZE) {
        return false;
    }
    return !hostname || wifi_manager_hostname_valid(hostname);
}

esp_err_t wifi_manager_save(const char *const ssid, const char *const password, const char *const hostname) {
    if (!wifi_manager_save_valid(ssid, password, hostname)) {
        return ESP_ERR_INVALID_ARG;
    }
    WifiManagerSettings settings = wifi_manager.settings;
    const bool network_changes = strcmp(ssid, settings.network.ssid) != 0 || password != NULL;
    if (settings.network.ssid[0] != '\0' && network_changes) {
        settings.previous = settings.network;
        settings.trial = true;
    }
    strlcpy(settings.network.ssid, ssid, sizeof(settings.network.ssid));
    if (password) {
        strlcpy(settings.network.password, password, sizeof(settings.network.password));
    }
    if (hostname) {
        strlcpy(settings.hostname, hostname, sizeof(settings.hostname));
    }
    const esp_err_t result = wifi_manager_settings_store(&settings);
    if (result != ESP_OK) {
        return result;
    }
    wifi_manager.settings = settings;
    ESP_LOGW(TAG, "Network settings saved, restarting");
    wifi_manager_restart_soon();
    return ESP_OK;
}
