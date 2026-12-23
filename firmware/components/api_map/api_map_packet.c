/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_packet.h"

#include <stdio.h>

static const ApiTransmitEventResult api_map_transmit_results[] = {
    [LOCONET_TRANSMIT_OK] = API_TRANSMIT_EVENT_RESULT_OK,
    [LOCONET_TRANSMIT_BUS_BUSY] = API_TRANSMIT_EVENT_RESULT_BUS_BUSY,
    [LOCONET_TRANSMIT_NO_ECHO] = API_TRANSMIT_EVENT_RESULT_NO_ECHO,
    [LOCONET_TRANSMIT_DISCONNECTED] = API_TRANSMIT_EVENT_RESULT_DISCONNECTED,
    [LOCONET_TRANSMIT_CANCELLED] = API_TRANSMIT_EVENT_RESULT_CANCELLED,
};

void api_map_hex(const uint8_t *const bytes, const size_t count, char *const out, const size_t size) {
    size_t length = 0;
    out[0] = '\0';
    for (size_t i = 0; i < count && length < size; i++) {
        const int written = snprintf(&out[length], size - length, i == 0 ? "%02X" : " %02X", bytes[i]);
        if (written > 0) length += (size_t)written;
    }
}

void api_map_packet(const LocoNetMessageRaw *const message, const int64_t ts_ms, ApiPacket *const out) {
    const uint8_t opcode = loconet_message_raw_opcode(message);
    *out = (ApiPacket){
        .ts = ts_ms,
        .opcode = opcode,
        .name = loconet_opcode_to_string(opcode),
        .fields = {.write = api_map_packet_fields, .context = message},
    };
    api_map_hex(message->data, message->size, out->bytes, sizeof(out->bytes));
}

static bool api_map_packet_at(void *const context, void *const out) {
    ApiMapPacketCursor *const cursor = context;
    return packets_at(cursor->packets, cursor->next, out);
}

static bool api_map_next_packet(void *const context, ApiPacket *const out) {
    ApiMapPacketCursor *const cursor = context;
    if (!api_map_locked(cursor->lock, api_map_packet_at, cursor, &cursor->current)) return false;
    cursor->next++;
    api_map_packet(&cursor->current.message, cursor->current.ts_ms, out);
    return true;
}

ApiPacketList api_map_packets(
    ApiMapPacketCursor *const cursor,
    const Packets *const packets,
    const ApiMapLock *const lock
) {
    *cursor = (ApiMapPacketCursor){.packets = packets, .lock = lock, .next = 0};
    return (ApiPacketList){.context = cursor, .next = api_map_next_packet};
}

void api_map_transmit(
    const LocoNetMessageRaw *const message,
    const LocoNetTransmitResult result,
    const int64_t ts_ms,
    ApiTransmitEvent *const out
) {
    *out = (ApiTransmitEvent){.ts = ts_ms, .result = api_map_transmit_results[result]};
    api_map_packet(message, ts_ms, &out->packet);
}
