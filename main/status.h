/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef STATUS_H
#define STATUS_H

#include <stdbool.h>
#include <stdint.h>

#include "loconet.h"

#define STATUS_TEXT_SIZE 33
#define STATUS_IP_SIZE 16
#define STATUS_TIME_SIZE 20

typedef struct StatusFirmware {
    char version[STATUS_TEXT_SIZE];
    char idf[STATUS_TEXT_SIZE];
    char built[STATUS_TEXT_SIZE];
} StatusFirmware;

typedef struct StatusSystem {
    int64_t uptime_ms;
    uint32_t free_heap;
    uint32_t min_free_heap;
    const char *reset_reason;
    char partition[STATUS_TEXT_SIZE];
    const char *ota_state;
    bool crash_dump;
    /** @brief Local time as YYYY-MM-DDTHH:MM:SS, empty until set from the network. */
    char time[STATUS_TIME_SIZE];
} StatusSystem;

typedef struct StatusStation {
    bool configured;
    bool connected;
    char ssid[STATUS_TEXT_SIZE];
    char ip[STATUS_IP_SIZE];
    int rssi;
} StatusStation;

typedef struct StatusAccessPoint {
    bool active;
    char ssid[STATUS_TEXT_SIZE];
    char ip[STATUS_IP_SIZE];
} StatusAccessPoint;

typedef struct StatusNetwork {
    char hostname[STATUS_TEXT_SIZE];
    StatusStation station;
    StatusAccessPoint access_point;
} StatusNetwork;

typedef struct StatusLocoNet {
    LocoNetStats stats;
    uint16_t throttle_id;
    int64_t last_packet_ms;
} StatusLocoNet;

typedef struct Status {
    StatusFirmware firmware;
    StatusSystem system;
    StatusNetwork network;
    StatusLocoNet loconet;
    uint32_t clients;
} Status;

/** @brief Gather the status. Don't call it with the gateway locked. */
void status_read(Status *out, uint32_t clients);

#endif
