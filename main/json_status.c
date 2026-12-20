/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_status.h"

#include "layout.h"

static cJSON *json_firmware(const StatusFirmware *const firmware) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "version", firmware->version);
    cJSON_AddStringToObject(object, "idf", firmware->idf);
    cJSON_AddStringToObject(object, "built", firmware->built);
    return object;
}

static cJSON *json_system(const StatusSystem *const system) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "uptime_ms", (double)system->uptime_ms);
    cJSON_AddNumberToObject(object, "free_heap", system->free_heap);
    cJSON_AddNumberToObject(object, "min_free_heap", system->min_free_heap);
    cJSON_AddStringToObject(object, "reset_reason", system->reset_reason);
    cJSON_AddStringToObject(object, "partition", system->partition);
    cJSON_AddStringToObject(object, "ota_state", system->ota_state);
    cJSON_AddBoolToObject(object, "crash_dump", system->crash_dump);
    if (system->time[0] == '\0') {
        cJSON_AddNullToObject(object, "time");
    } else {
        cJSON_AddStringToObject(object, "time", system->time);
    }
    return object;
}

static cJSON *json_station(const StatusStation *const station) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddBoolToObject(object, "configured", station->configured);
    cJSON_AddBoolToObject(object, "connected", station->connected);
    cJSON_AddStringToObject(object, "ssid", station->ssid);
    cJSON_AddStringToObject(object, "ip", station->ip);
    cJSON_AddNumberToObject(object, "rssi", station->rssi);
    return object;
}

static cJSON *json_access_point(const StatusAccessPoint *const access_point) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddBoolToObject(object, "active", access_point->active);
    cJSON_AddStringToObject(object, "ssid", access_point->ssid);
    cJSON_AddStringToObject(object, "ip", access_point->ip);
    return object;
}

static cJSON *json_network(const StatusNetwork *const network) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "hostname", network->hostname);
    cJSON_AddItemToObject(object, "station", json_station(&network->station));
    cJSON_AddItemToObject(object, "access_point", json_access_point(&network->access_point));
    return object;
}

static cJSON *json_loconet(const StatusLocoNet *const loconet) {
    const LocoNetStats *const stats = &loconet->stats;
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "received", stats->received);
    cJSON_AddNumberToObject(object, "sent", stats->sent);
    cJSON_AddNumberToObject(object, "bad_checksums", stats->bad_checksums);
    cJSON_AddNumberToObject(object, "dropped_packets", stats->dropped_packets);
    cJSON_AddNumberToObject(object, "busy_messages", stats->busy_messages);
    cJSON_AddNumberToObject(object, "collisions", stats->collisions);
    cJSON_AddNumberToObject(object, "throttle_id", loconet->throttle_id);
    if (loconet->last_packet_ms == LAYOUT_NEVER) {
        cJSON_AddNullToObject(object, "last_packet_ms");
    } else {
        cJSON_AddNumberToObject(object, "last_packet_ms", (double)loconet->last_packet_ms);
    }
    return object;
}

cJSON *json_status(const Status *const status) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddItemToObject(object, "firmware", json_firmware(&status->firmware));
    cJSON_AddItemToObject(object, "system", json_system(&status->system));
    cJSON_AddItemToObject(object, "network", json_network(&status->network));
    cJSON_AddItemToObject(object, "loconet", json_loconet(&status->loconet));
    cJSON_AddNumberToObject(object, "clients", status->clients);
    return object;
}
