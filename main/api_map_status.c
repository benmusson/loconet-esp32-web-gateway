/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_status.h"

#include <string.h>

#include "api_map_layout.h"

static ApiStatusSystemOtaState api_map_ota_state(const char *const name) {
    for (size_t i = 0; i < API_STATUS_SYSTEM_OTA_STATE_COUNT; i++) {
        if (strcmp(api_status_system_ota_state_names[i], name) == 0) return (ApiStatusSystemOtaState)i;
    }
    return API_STATUS_SYSTEM_OTA_STATE_UNDEFINED;
}

static ApiStatusSystem api_map_system(const StatusSystem *const system) {
    const ApiStatusSystem out = {
        .uptime_ms = system->uptime_ms,
        .free_heap = system->free_heap,
        .min_free_heap = system->min_free_heap,
        .reset_reason = system->reset_reason,
        .partition = system->partition,
        .ota_state = api_map_ota_state(system->ota_state),
        .crash_dump = system->crash_dump,
        .has_time = system->time[0] != '\0',
        .time = system->time,
    };
    return out;
}

static ApiStatusNetwork api_map_network(const StatusNetwork *const network) {
    const ApiStatusNetworkStation station = {
        .configured = network->station.configured,
        .connected = network->station.connected,
        .ssid = network->station.ssid,
        .ip = network->station.ip,
        .rssi = network->station.rssi,
    };
    const ApiStatusNetworkAccessPoint access_point = {
        .active = network->access_point.active,
        .ssid = network->access_point.ssid,
        .ip = network->access_point.ip,
    };
    const ApiStatusNetwork out = {.hostname = network->hostname, .station = station, .access_point = access_point};
    return out;
}

static ApiStatusLoconet api_map_loconet(const StatusLocoNet *const loconet) {
    const LocoNetStats *const stats = &loconet->stats;
    ApiStatusLoconet out = {
        .received = stats->received,
        .sent = stats->sent,
        .bad_checksums = stats->bad_checksums,
        .dropped_packets = stats->dropped_packets,
        .busy_messages = stats->busy_messages,
        .collisions = stats->collisions,
        .throttle_id = loconet->throttle_id,
    };
    api_map_time(loconet->last_packet_ms, &out.has_last_packet_ms, &out.last_packet_ms);
    return out;
}

void api_map_status(const Status *const status, ApiStatus *const out) {
    const ApiStatusFirmware firmware = {
        .version = status->firmware.version,
        .idf = status->firmware.idf,
        .built = status->firmware.built,
    };
    *out = (ApiStatus){
        .firmware = firmware,
        .system = api_map_system(&status->system),
        .network = api_map_network(&status->network),
        .loconet = api_map_loconet(&status->loconet),
        .clients = status->clients,
    };
}
