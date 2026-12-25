/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "packets.h"

void packets_init(Packets *const packets) {
    packets->tail = 0;
    packets->used = 0;
    packets->head = 0;
    packets->count = 0;
}

static void packets_drop_oldest(Packets *const packets) {
    packets->used = (uint16_t)(packets->used - packets->entries[packets->head].size);
    packets->head = (uint8_t)((packets->head + 1) % PACKETS_CAPACITY);
    packets->count--;
}

void packets_add(Packets *const packets, const LocoNetMessageRaw *const message, const int64_t ts_ms) {
    const uint8_t size = message->size;
    while (packets->count > 0 && (packets->count == PACKETS_CAPACITY || packets->used + size > PACKETS_BYTES)) {
        packets_drop_oldest(packets);
    }
    if (packets->count == 0) packets->tail = 0;
    const uint8_t slot = (uint8_t)((packets->head + packets->count) % PACKETS_CAPACITY);
    packets->entries[slot] = (PacketsEntry){.ts_ms = ts_ms, .at = packets->tail, .size = size};
    for (uint8_t i = 0; i < size; i++) packets->bytes[(packets->tail + i) % PACKETS_BYTES] = message->data[i];
    packets->tail = (uint16_t)((packets->tail + size) % PACKETS_BYTES);
    packets->used = (uint16_t)(packets->used + size);
    packets->count++;
}

bool packets_at(const Packets *const packets, const uint8_t index, Packet *const out) {
    if (index >= packets->count) return false;
    const PacketsEntry *const entry = &packets->entries[(packets->head + index) % PACKETS_CAPACITY];
    out->ts_ms = entry->ts_ms;
    out->message.size = entry->size;
    for (uint8_t i = 0; i < entry->size; i++) out->message.data[i] = packets->bytes[(entry->at + i) % PACKETS_BYTES];
    return true;
}
