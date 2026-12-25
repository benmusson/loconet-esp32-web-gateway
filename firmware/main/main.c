/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_routes.h"
#include "esp_event.h"
#include "esp_log.h"
#include "esp_netif.h"
#include "events.h"
#include "gateway.h"
#include "gateway_lights.h"
#include "village_settings.h"
#include "leds.h"
#include "log_ring.h"
#include "network_time.h"
#include "nvs_flash.h"
#include "ota_update.h"
#include "perf_counters.h"
#include "web_server.h"
#include "wifi_manager.h"

#define MAIN_HEALTHY_FOR_MS 15000
#define MAIN_ROLLBACK_DEADLINE_MS 120000

static const char *TAG = "main";

static bool main_web_started;

static const WifiManagerConfig main_wifi_config = {
    .access_point_prefix = "LocoNet-GW-",
    .default_hostname = "loconet-gw",
    .instance_name = "LocoNet Web Gateway",
};

static esp_err_t main_init_nvs(void) {
    const esp_err_t result = nvs_flash_init();
    if (result != ESP_ERR_NVS_NO_FREE_PAGES && result != ESP_ERR_NVS_NEW_VERSION_FOUND) return result;
    ESP_LOGW(TAG, "NVS layout changed, erasing it");
    const esp_err_t erased = nvs_flash_erase();
    return erased == ESP_OK ? nvs_flash_init() : erased;
}

static esp_err_t main_start_web(void) {
    httpd_handle_t server;
    esp_err_t result = web_server_start(&server, API_ROUTE_COUNT);
    if (result == ESP_OK) result = web_server_register(server, api_routes, api_routes_count);
    if (result == ESP_OK) result = web_server_register_assets(server, web_server_assets, web_server_asset_count);
    if (result == ESP_OK) result = events_start(server);
    return result;
}

static void main_report_allocation(const PerfTag tag, const size_t size) {
    ESP_LOGW(TAG, "The %s code took %u bytes from the heap after boot", perf_tag_names[tag], (unsigned)size);
}

static bool main_healthy(void) {
    WifiManagerStatus status;
    wifi_manager_status(&status);
    const bool reachable = status.station_connected || (!status.station_configured && status.access_point_active);
    return main_web_started && reachable;
}

void app_main(void) {
    log_ring_start();
    ESP_LOGI(TAG, "LocoNet Web Gateway starting");
    ESP_ERROR_CHECK(main_init_nvs());
    ESP_ERROR_CHECK(esp_netif_init());
    ESP_ERROR_CHECK(esp_event_loop_create_default());
    ESP_ERROR_CHECK(wifi_manager_start(&main_wifi_config));
    ESP_ERROR_CHECK(network_time_start());
    gateway_lights_init();
    const esp_err_t gateway = gateway_start(events_publish);
    const esp_err_t village = village_settings_start();
    const esp_err_t web = main_start_web();
    if (gateway != ESP_OK) ESP_LOGE(TAG, "LocoNet failed to start: %s", esp_err_to_name(gateway));
    if (village != ESP_OK) ESP_LOGE(TAG, "The village and its lights failed to start: %s", esp_err_to_name(village));
    main_web_started = web == ESP_OK;
    if (!main_web_started) ESP_LOGE(TAG, "Web server failed to start: %s", esp_err_to_name(web));
    ESP_ERROR_CHECK(leds_start(gateway != ESP_OK || web != ESP_OK));
    ota_update_confirm_when_healthy(main_healthy, MAIN_HEALTHY_FOR_MS, MAIN_ROLLBACK_DEADLINE_MS);
    perf_boot_finished(main_report_allocation);
}
