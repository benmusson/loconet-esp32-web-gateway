/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "status.h"

#include <string.h>

#include "crash_dump.h"
#include "device.h"
#include "esp_app_desc.h"
#include "esp_system.h"
#include "gateway.h"
#include "network_time.h"
#include "ota_update.h"
#include "wifi_manager.h"

static void status_read_firmware(StatusFirmware *const out) {
    const esp_app_desc_t *const app = esp_app_get_description();
    strlcpy(out->version, app->version, sizeof(out->version));
    strlcpy(out->idf, app->idf_ver, sizeof(out->idf));
    snprintf(out->built, sizeof(out->built), "%s %s", app->date, app->time);
}

static void status_read_system(StatusSystem *const out) {
    *out = (StatusSystem){
        .uptime_ms = device_uptime_ms(),
        .free_heap = esp_get_free_heap_size(),
        .min_free_heap = esp_get_minimum_free_heap_size(),
        .reset_reason = device_reset_reason(),
        .ota_state = ota_update_state(),
        .crash_dump = crash_dump_present(),
    };
    strlcpy(out->partition, ota_update_partition(), sizeof(out->partition));
    struct tm local;
    if (network_time_local(&local)) strftime(out->time, sizeof(out->time), "%Y-%m-%dT%H:%M:%S", &local);
}

static void status_read_network(StatusNetwork *const out) {
    WifiManagerStatus wifi;
    wifi_manager_status(&wifi);
    strlcpy(out->hostname, wifi.hostname, sizeof(out->hostname));
    out->station = (StatusStation){
        .configured = wifi.station_configured,
        .connected = wifi.station_connected,
        .rssi = wifi.station_rssi,
    };
    strlcpy(out->station.ssid, wifi.station_ssid, sizeof(out->station.ssid));
    strlcpy(out->station.ip, wifi.station_ip, sizeof(out->station.ip));
    out->access_point = (StatusAccessPoint){.active = wifi.access_point_active};
    strlcpy(out->access_point.ssid, wifi.access_point_ssid, sizeof(out->access_point.ssid));
    strlcpy(out->access_point.ip, wifi.access_point_ip, sizeof(out->access_point.ip));
}

static void status_read_loconet(StatusLocoNet *const out) {
    const GatewayState *const state = gateway_lock();
    out->throttle_id = state->throttles.throttle_id;
    out->last_packet_ms = state->last_packet_ms;
    gateway_unlock();
    out->stats = gateway_loconet_stats();
}

void status_read(Status *const out, const uint32_t clients) {
    *out = (Status){.clients = clients};
    status_read_firmware(&out->firmware);
    status_read_system(&out->system);
    status_read_network(&out->network);
    status_read_loconet(&out->loconet);
}
