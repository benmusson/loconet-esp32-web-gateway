/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "network_time.h"

#include <stdlib.h>
#include <string.h>
#include <sys/time.h>

#include "esp_attr.h"
#include "esp_netif_sntp.h"
#include "network_time_store.h"

#define NETWORK_TIME_EARLIEST_YEAR 2024
#define NETWORK_TIME_TM_YEAR_BASE 1900
#define NETWORK_TIME_MS_PER_S 1000
#define NETWORK_TIME_US_PER_MS 1000

static NetworkTimeSettings network_time_saved;
static bool network_time_syncing;
static RTC_NOINIT_ATTR NetworkTimeSource network_time_last_source;

static void network_time_synced(struct timeval *const time) {
    (void)time;
    network_time_last_source = NETWORK_TIME_NETWORK;
}

static void network_time_stop_sync(void) {
    if (!network_time_syncing) return;
    esp_netif_sntp_deinit();
    network_time_syncing = false;
}

static esp_err_t network_time_start_sync(void) {
    if (!network_time_saved.network) return ESP_OK;
    esp_sntp_config_t config = ESP_NETIF_SNTP_DEFAULT_CONFIG(network_time_saved.server);
    config.sync_cb = network_time_synced;
    const esp_err_t result = esp_netif_sntp_init(&config);
    network_time_syncing = result == ESP_OK;
    return result;
}

esp_err_t network_time_start(void) {
    network_time_store_load(&network_time_saved);
    return network_time_start_sync();
}

esp_err_t network_time_configure(const NetworkTimeSettings *const settings) {
    const esp_err_t saved = network_time_store_save(settings);
    if (saved != ESP_OK) return saved;
    network_time_stop_sync();
    network_time_saved = *settings;
    return network_time_start_sync();
}

void network_time_settings(NetworkTimeSettings *const out) {
    *out = network_time_saved;
}

esp_err_t network_time_set(const int64_t unix_ms) {
    const struct timeval time = {
        .tv_sec = (time_t)(unix_ms / NETWORK_TIME_MS_PER_S),
        .tv_usec = (suseconds_t)(unix_ms % NETWORK_TIME_MS_PER_S * NETWORK_TIME_US_PER_MS),
    };
    if (settimeofday(&time, NULL) != 0) return ESP_FAIL;
    network_time_last_source = NETWORK_TIME_MANUAL;
    return ESP_OK;
}

static bool network_time_known_source(const NetworkTimeSource source) {
    return source == NETWORK_TIME_NETWORK || source == NETWORK_TIME_MANUAL;
}

NetworkTimeSource network_time_source(void) {
    struct tm local;
    if (!network_time_local(&local)) return NETWORK_TIME_UNSET;
    return network_time_known_source(network_time_last_source) ? network_time_last_source : NETWORK_TIME_MANUAL;
}

void network_time_set_zone(const char *const time_zone) {
    setenv("TZ", time_zone, 1);
    tzset();
}

bool network_time_local(struct tm *const out) {
    const time_t now = time(NULL);
    localtime_r(&now, out);
    return out->tm_year + NETWORK_TIME_TM_YEAR_BASE >= NETWORK_TIME_EARLIEST_YEAR;
}
