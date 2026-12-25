/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef PACKETS_H
#define PACKETS_H

#include <stdbool.h>
#include <stdint.h>

#include "loconet.h"

#define PACKETS_CAPACITY 64

/** @brief How many bytes of messages the history keeps, enough for its 64 messages at the lengths LocoNet uses. */
#define PACKETS_BYTES 1280

typedef struct Packet {
    int64_t ts_ms;
    LocoNetMessageRaw message;
} Packet;

/** @brief Where one kept message's bytes are. */
typedef struct PacketsEntry {
    int64_t ts_ms;
    uint16_t at;
    uint8_t size;
} PacketsEntry;

/** @brief The latest messages, oldest first, each kept at its own length in a ring of bytes. */
typedef struct Packets {
    PacketsEntry entries[PACKETS_CAPACITY];
    uint8_t bytes[PACKETS_BYTES];
    uint16_t tail;
    uint16_t used;
    uint8_t head;
    uint8_t count;
} Packets;

void packets_init(Packets *packets);

/** @brief Keep a message, letting the oldest go when there isn't room for it. */
void packets_add(Packets *packets, const LocoNetMessageRaw *message, int64_t ts_ms);

/** @brief The packet @p index places after the oldest one still kept; false past the newest. */
bool packets_at(const Packets *packets, uint8_t index, Packet *out);

#endif
