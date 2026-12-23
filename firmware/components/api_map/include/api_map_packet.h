/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_PACKET_H
#define API_MAP_PACKET_H

#include <stddef.h>

#include "api_map_lock.h"
#include "api_types.h"
#include "packets.h"

typedef struct ApiMapPacketCursor {
    const Packets *packets;
    const ApiMapLock *lock;
    uint8_t next;
    Packet current;
} ApiMapPacketCursor;

/** @brief @p bytes as hex pairs separated by spaces, such as "B0 0B 30", cut short to fit @p size. */
void api_map_hex(const uint8_t *bytes, size_t count, char *out, size_t size);

/** @brief Map a packet. Its decoded fields are built from @p message when encoded, so it must outlive @p out. */
void api_map_packet(const LocoNetMessageRaw *message, int64_t ts_ms, ApiPacket *out);

/** @brief The packets kept, oldest first, each read under @p lock, encoded from @p cursor, which must outlive the list.
 */
ApiPacketList api_map_packets(ApiMapPacketCursor *cursor, const Packets *packets, const ApiMapLock *lock);

void api_map_transmit(
    const LocoNetMessageRaw *message,
    LocoNetTransmitResult result,
    int64_t ts_ms,
    ApiTransmitEvent *out
);

/** @brief The fields loconet-c decodes from @p message, as a free-form object. */
bool api_map_packet_fields(const void *message, ApiCodecWriter *writer);

#endif
