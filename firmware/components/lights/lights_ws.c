/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "lights_ws.h"

#define WS_FIN 0x80u
#define WS_MASKED 0x80u
#define WS_SHORT_LIMIT 125
#define WS_MEDIUM_LENGTH 126
#define WS_MEDIUM_LIMIT 0xFFFFu
#define WS_LONG_LENGTH 127
#define WS_LONG_BYTES 8
#define WS_PORT_LIMIT 65535
#define WS_DECIMAL 10
#define WS_BASE64_GROUP 3
#define WS_BASE64_BITS 6
#define WS_BASE64_MASK 0x3Fu
#define WS_BYTE_BITS 8

static const char ws_base64[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
static const char ws_head_end[] = "\r\n\r\n";
static const char ws_switching[] = "HTTP/1.1 101";

bool lights_ws_address(const char *const address, char host[LIGHTS_WS_HOST_SIZE], uint16_t *const port) {
    const char *const colon = strchr(address, ':');
    const size_t host_length = colon ? (size_t)(colon - address) : strlen(address);
    if (host_length == 0 || host_length >= LIGHTS_WS_HOST_SIZE) return false;
    memcpy(host, address, host_length);
    host[host_length] = '\0';
    *port = LIGHTS_WS_DEFAULT_PORT;
    if (!colon) return true;
    char *end;
    const long number = strtol(colon + 1, &end, WS_DECIMAL);
    if (end == colon + 1 || *end != '\0' || number < 1 || number > WS_PORT_LIMIT) return false;
    *port = (uint16_t)number;
    return true;
}

void lights_ws_key(const uint8_t random[LIGHTS_WS_KEY_BYTES], char out[LIGHTS_WS_KEY_SIZE]) {
    size_t length = 0;
    for (size_t i = 0; i < LIGHTS_WS_KEY_BYTES; i += WS_BASE64_GROUP) {
        const size_t count = LIGHTS_WS_KEY_BYTES - i < WS_BASE64_GROUP ? LIGHTS_WS_KEY_BYTES - i : WS_BASE64_GROUP;
        uint32_t group = 0;
        for (size_t j = 0; j < WS_BASE64_GROUP; j++) {
            group = (group << WS_BYTE_BITS) | (j < count ? random[i + j] : 0u);
        }
        for (size_t j = 0; j <= WS_BASE64_GROUP; j++) {
            const unsigned shift = (unsigned)(WS_BASE64_GROUP - j) * WS_BASE64_BITS;
            out[length++] = j <= count ? ws_base64[(group >> shift) & WS_BASE64_MASK] : '=';
        }
    }
    out[length] = '\0';
}

size_t lights_ws_request(char *const out, const size_t size, const char *const address, const char *const key) {
    const int length = snprintf(
        out,
        size,
        "GET /ws HTTP/1.1\r\nHost: %s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
        "Sec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n",
        address,
        key
    );
    return length < 0 || (size_t)length >= size ? 0 : (size_t)length;
}

size_t lights_ws_head_end(const char *const data, const size_t length) {
    const size_t marker = strlen(ws_head_end);
    for (size_t i = 0; i + marker <= length; i++) {
        if (memcmp(data + i, ws_head_end, marker) == 0) return i + marker;
    }
    return 0;
}

bool lights_ws_head_accepted(const char *const data, const size_t length) {
    const size_t status = strlen(ws_switching);
    return length > status && memcmp(data, ws_switching, status) == 0 && (data[status] == ' ' || data[status] == '\r');
}

static size_t ws_length_field(uint8_t *const out, const size_t length) {
    if (length <= WS_SHORT_LIMIT) {
        out[0] = (uint8_t)(WS_MASKED | length);
        return 1;
    }
    if (length <= WS_MEDIUM_LIMIT) {
        out[0] = WS_MASKED | WS_MEDIUM_LENGTH;
        out[1] = (uint8_t)(length >> WS_BYTE_BITS);
        out[2] = (uint8_t)length;
        return 3;
    }
    out[0] = WS_MASKED | WS_LONG_LENGTH;
    for (size_t i = 0; i < WS_LONG_BYTES; i++) {
        out[1 + i] = (uint8_t)((uint64_t)length >> ((WS_LONG_BYTES - 1 - i) * WS_BYTE_BITS));
    }
    return 1 + WS_LONG_BYTES;
}

size_t lights_ws_frame(
    uint8_t *const out,
    const size_t size,
    const LightsWsOpcode opcode,
    const uint8_t *const payload,
    const size_t length,
    const uint8_t mask[LIGHTS_WS_MASK_BYTES]
) {
    uint8_t header[LIGHTS_WS_HEADER_LIMIT] = {(uint8_t)(WS_FIN | opcode)};
    size_t header_length = 1 + ws_length_field(header + 1, length);
    memcpy(header + header_length, mask, LIGHTS_WS_MASK_BYTES);
    header_length += LIGHTS_WS_MASK_BYTES;
    if (header_length + length > size) return 0;
    memcpy(out, header, header_length);
    for (size_t i = 0; i < length; i++) out[header_length + i] = payload[i] ^ mask[i % LIGHTS_WS_MASK_BYTES];
    return header_length + length;
}
