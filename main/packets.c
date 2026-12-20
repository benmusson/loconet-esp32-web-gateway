/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "packets.h"

void packets_init(Packets *const packets) {
    *packets = (Packets){.head = 0, .count = 0};
}

const Packet *packets_add(Packets *const packets, const LocoNetMessageRaw *const message, const int64_t ts_ms) {
    const uint8_t slot = (uint8_t)((packets->head + packets->count) % PACKETS_CAPACITY);
    packets->entries[slot] = (Packet){.ts_ms = ts_ms, .message = *message};
    if (packets->count < PACKETS_CAPACITY) {
        packets->count++;
    } else {
        packets->head = (uint8_t)((packets->head + 1) % PACKETS_CAPACITY);
    }
    return &packets->entries[slot];
}

const Packet *packets_at(const Packets *const packets, const uint8_t index) {
    if (index >= packets->count) {
        return NULL;
    }
    return &packets->entries[(packets->head + index) % PACKETS_CAPACITY];
}
