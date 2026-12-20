/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "network_time.h"

#include <stdlib.h>

#include "esp_netif_sntp.h"

#define NETWORK_TIME_SERVER "pool.ntp.org"
#define NETWORK_TIME_EARLIEST_YEAR 2024
#define NETWORK_TIME_TM_YEAR_BASE 1900

esp_err_t network_time_start(void) {
    const esp_sntp_config_t config = ESP_NETIF_SNTP_DEFAULT_CONFIG(NETWORK_TIME_SERVER);
    return esp_netif_sntp_init(&config);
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
