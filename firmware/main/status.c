/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "status.h"

#include <stdio.h>
#include <string.h>

#include "crash_dump.h"
#include "device.h"
#include "esp_app_desc.h"
#include "esp_heap_caps.h"
#include "esp_system.h"
#include "gateway.h"
#include "layout.h"
#include "network_time.h"
#include "ota_update.h"
#include "status_tasks.h"
#include "wifi_manager.h"

static ApiStatusSystemOtaState status_ota_state(const char *const name) {
    for (size_t i = 0; i < API_STATUS_SYSTEM_OTA_STATE_COUNT; i++) {
        if (strcmp(api_status_system_ota_state_names[i], name) == 0) return (ApiStatusSystemOtaState)i;
    }
    return API_STATUS_SYSTEM_OTA_STATE_UNDEFINED;
}

static void status_read_firmware(ApiStatusFirmware *const out) {
    const esp_app_desc_t *const app = esp_app_get_description();
    strlcpy(out->version, app->version, sizeof(out->version));
    strlcpy(out->idf, app->idf_ver, sizeof(out->idf));
    snprintf(out->built, sizeof(out->built), "%s %s", app->date, app->time);
}

static const ApiClockSource status_clock_sources[] = {
    [NETWORK_TIME_UNSET] = API_CLOCK_SOURCE_UNSET,
    [NETWORK_TIME_NETWORK] = API_CLOCK_SOURCE_NETWORK,
    [NETWORK_TIME_MANUAL] = API_CLOCK_SOURCE_MANUAL,
};

void status_read_clock(bool *const has_time, char time[STATUS_TIME_SIZE], ApiClockSource *const source) {
    struct tm local;
    *has_time = network_time_local(&local);
    if (*has_time) strftime(time, STATUS_TIME_SIZE, "%Y-%m-%dT%H:%M:%S", &local);
    *source = status_clock_sources[network_time_source()];
}

static void status_read_system(ApiStatusSystem *const out) {
    *out = (ApiStatusSystem){
        .uptime_ms = device_uptime_ms(),
        .free_heap = esp_get_free_heap_size(),
        .min_free_heap = esp_get_minimum_free_heap_size(),
        .largest_free_block = heap_caps_get_largest_free_block(MALLOC_CAP_8BIT),
        .reset_reason = device_reset_reason(),
        .ota_state = status_ota_state(ota_update_state()),
        .crash_dump = crash_dump_present(),
    };
    strlcpy(out->partition, ota_update_partition(), sizeof(out->partition));
    status_read_tasks(out);
    status_read_clock(&out->has_time, out->time, &out->clock);
}

static void status_read_network(ApiStatusNetwork *const out) {
    WifiManagerStatus wifi;
    wifi_manager_status(&wifi);
    strlcpy(out->hostname, wifi.hostname, sizeof(out->hostname));
    out->station = (ApiStatusNetworkStation){
        .configured = wifi.station_configured,
        .connected = wifi.station_connected,
        .rssi = wifi.station_rssi,
    };
    strlcpy(out->station.ssid, wifi.station_ssid, sizeof(out->station.ssid));
    strlcpy(out->station.ip, wifi.station_ip, sizeof(out->station.ip));
    out->access_point = (ApiStatusNetworkAccessPoint){.active = wifi.access_point_active};
    strlcpy(out->access_point.ssid, wifi.access_point_ssid, sizeof(out->access_point.ssid));
    strlcpy(out->access_point.ip, wifi.access_point_ip, sizeof(out->access_point.ip));
}

static void status_read_loconet(ApiStatusLoconet *const out) {
    const GatewayState *const state = gateway_lock();
    const int64_t last_packet_ms = state->last_packet_ms;
    const uint16_t throttle_id = state->throttles.throttle_id;
    gateway_unlock();
    const LocoNetStats stats = gateway_loconet_stats();
    *out = (ApiStatusLoconet){
        .received = stats.received,
        .sent = stats.sent,
        .bad_checksums = stats.bad_checksums,
        .dropped_packets = stats.dropped_packets,
        .busy_messages = stats.busy_messages,
        .collisions = stats.collisions,
        .throttle_id = throttle_id,
        .has_last_packet_ms = last_packet_ms != LAYOUT_NEVER,
        .last_packet_ms = last_packet_ms,
    };
}

void status_read(Status *const out, const uint32_t clients) {
    *out = (Status){.clients = clients};
    status_read_firmware(&out->firmware);
    status_read_system(&out->system);
    status_read_network(&out->network);
    status_read_loconet(&out->loconet);
}
