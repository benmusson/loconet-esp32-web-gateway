#pragma once

#include <stdint.h>

#include "loconet.h"

typedef struct {
    uint32_t rx_packets;
    uint32_t rx_dropped;        /* queue full: bridge task fell behind */
    uint32_t rx_bad_checksum;
    int64_t last_rx_ms;         /* -1 if nothing received yet */
    uint32_t tx_packets;        /* sent and verified by echo */
    uint32_t tx_failed;
    uint32_t collisions;        /* retried */
} loconet_bridge_stats_t;

/* Start the LocoNet UART and the bridge task. Every packet (received, or sent by us)
 * updates the layout state and is forwarded to WebSocket clients as a JSON event;
 * received packets also drive the throttles. Call after http_server_start(). */
void loconet_bridge_start(void);

void loconet_bridge_get_stats(loconet_bridge_stats_t *stats);

/* Send on LocoNet: waits for an idle bus, verifies the echo, retries on collision.
 * Blocks for a few ms. Must not be called from the LocoNet UART task. */
LocoNetSendStatus loconet_bridge_send(LocoNetMessageRaw *message);

LocoNetInterfaceHandle loconet_bridge_interface(void);
