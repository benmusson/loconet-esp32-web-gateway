/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef PACKETS_H
#define PACKETS_H

#include <stdint.h>

#include "loconet.h"

#define PACKETS_CAPACITY 64

typedef struct Packet {
    int64_t ts_ms;
    LocoNetMessageRaw message;
} Packet;

typedef struct Packets {
    Packet entries[PACKETS_CAPACITY];
    uint8_t head;
    uint8_t count;
} Packets;

void packets_init(Packets *packets);

const Packet *packets_add(Packets *packets, const LocoNetMessageRaw *message, int64_t ts_ms);

/** @brief The packet @p index places after the oldest one still kept. */
const Packet *packets_at(const Packets *packets, uint8_t index);

#endif
