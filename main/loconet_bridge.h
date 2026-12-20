#pragma once

#include <stdint.h>

typedef struct {
    uint32_t rx_packets;
    uint32_t rx_dropped;   /* queue full: bridge task fell behind */
    int64_t last_rx_ms;    /* -1 if nothing received yet */
    int track_power;       /* 1 on, 0 off, -1 unknown (from GPON/GPOFF and slot data) */
} loconet_bridge_stats_t;

/* Start the LocoNet UART and forward every received packet to WebSocket
 * clients as a JSON event. Call after http_server_start(). */
void loconet_bridge_start(void);

void loconet_bridge_get_stats(loconet_bridge_stats_t *stats);
