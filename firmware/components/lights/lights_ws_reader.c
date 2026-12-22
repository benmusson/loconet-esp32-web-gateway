/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "lights_ws.h"

#define WS_OPCODE_MASK 0x0Fu
#define WS_CONTROL_BIT 0x08u
#define WS_MASKED 0x80u
#define WS_LENGTH_MASK 0x7Fu
#define WS_MEDIUM_LENGTH 126
#define WS_LONG_LENGTH 127
#define WS_MEDIUM_BYTES 2
#define WS_LONG_BYTES 8
#define WS_FIRST_BYTES 2
#define WS_BYTE_BITS 8

void lights_ws_reader_init(LightsWsReader *const reader) {
    memset(reader, 0, sizeof(*reader));
}

static size_t ws_header_needed(const LightsWsReader *const reader) {
    if (reader->header_length < WS_FIRST_BYTES) return WS_FIRST_BYTES;
    const uint8_t length = reader->header[1] & WS_LENGTH_MASK;
    const size_t extended = length == WS_MEDIUM_LENGTH ? WS_MEDIUM_BYTES : length == WS_LONG_LENGTH ? WS_LONG_BYTES : 0;
    const size_t mask = (reader->header[1] & WS_MASKED) ? LIGHTS_WS_MASK_BYTES : 0;
    return WS_FIRST_BYTES + extended + mask;
}

static uint64_t ws_payload_length(const LightsWsReader *const reader) {
    const uint8_t length = reader->header[1] & WS_LENGTH_MASK;
    if (length < WS_MEDIUM_LENGTH) return length;
    const size_t bytes = length == WS_MEDIUM_LENGTH ? WS_MEDIUM_BYTES : WS_LONG_BYTES;
    uint64_t total = 0;
    for (size_t i = 0; i < bytes; i++) total = (total << WS_BYTE_BITS) | reader->header[WS_FIRST_BYTES + i];
    return total;
}

static const uint8_t *ws_mask(const LightsWsReader *const reader) {
    return reader->header + reader->header_length - LIGHTS_WS_MASK_BYTES;
}

static bool ws_is_control(const LightsWsReader *const reader) {
    return (reader->opcode & WS_CONTROL_BIT) != 0;
}

static LightsWsEvent ws_frame_done(LightsWsReader *const reader) {
    const uint8_t opcode = reader->opcode;
    reader->header_length = 0;
    reader->in_payload = false;
    if (opcode == LIGHTS_WS_PING) return LIGHTS_WS_READ_PING;
    if (opcode == LIGHTS_WS_CLOSE) return LIGHTS_WS_READ_CLOSE;
    return LIGHTS_WS_READ_ALL;
}

static bool ws_start_payload(LightsWsReader *const reader) {
    reader->opcode = reader->header[0] & WS_OPCODE_MASK;
    reader->masked = (reader->header[1] & WS_MASKED) != 0;
    reader->remaining = ws_payload_length(reader);
    reader->offset = 0;
    reader->control_length = 0;
    reader->in_payload = true;
    return !ws_is_control(reader) || reader->remaining <= LIGHTS_WS_CONTROL_LIMIT;
}

static void ws_take_payload(LightsWsReader *const reader, const uint8_t *const data, const size_t count) {
    if (ws_is_control(reader)) {
        for (size_t i = 0; i < count; i++) {
            const uint8_t mask = reader->masked ? ws_mask(reader)[(reader->offset + i) % LIGHTS_WS_MASK_BYTES] : 0;
            reader->control[reader->control_length++] = data[i] ^ mask;
        }
    }
    reader->offset += count;
    reader->remaining -= count;
}

LightsWsEvent lights_ws_read(
    LightsWsReader *const reader,
    const uint8_t *const data,
    const size_t length,
    size_t *const used
) {
    size_t at = 0;
    while (at < length || (reader->in_payload && reader->remaining == 0)) {
        if (reader->in_payload) {
            const size_t left = length - at;
            const size_t count = reader->remaining < left ? (size_t)reader->remaining : left;
            ws_take_payload(reader, data + at, count);
            at += count;
            if (reader->remaining > 0) break;
            const LightsWsEvent event = ws_frame_done(reader);
            if (event != LIGHTS_WS_READ_ALL) {
                *used = at;
                return event;
            }
            continue;
        }
        reader->header[reader->header_length++] = data[at++];
        if (reader->header_length < ws_header_needed(reader)) continue;
        if (!ws_start_payload(reader)) {
            *used = at;
            return LIGHTS_WS_READ_BAD;
        }
    }
    *used = at;
    return LIGHTS_WS_READ_ALL;
}
