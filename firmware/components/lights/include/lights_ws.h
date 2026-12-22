/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file lights_ws.h
 * @brief The WebSocket client side the gateway needs to talk to WLED: the upgrade request, the end of the server's
 *        handshake, masked frames out, and a reader that skips whatever the board sends without keeping it.
 */

#ifndef LIGHTS_WS_H
#define LIGHTS_WS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#define LIGHTS_WS_HOST_SIZE 64
#define LIGHTS_WS_KEY_BYTES 16
#define LIGHTS_WS_KEY_SIZE 25
#define LIGHTS_WS_MASK_BYTES 4
#define LIGHTS_WS_HEADER_LIMIT 14
#define LIGHTS_WS_CONTROL_LIMIT 125
#define LIGHTS_WS_DEFAULT_PORT 80

typedef enum LightsWsOpcode {
    LIGHTS_WS_CONTINUATION = 0x0,
    LIGHTS_WS_TEXT = 0x1,
    LIGHTS_WS_BINARY = 0x2,
    LIGHTS_WS_CLOSE = 0x8,
    LIGHTS_WS_PING = 0x9,
    LIGHTS_WS_PONG = 0xA,
} LightsWsOpcode;

/** @brief What a reader met that needs an answer. */
typedef enum LightsWsEvent {
    LIGHTS_WS_READ_ALL = 0,
    /** @brief A ping, whose payload is in the reader's control buffer. */
    LIGHTS_WS_READ_PING,
    LIGHTS_WS_READ_CLOSE,
    /** @brief Not a WebSocket frame a server may send. */
    LIGHTS_WS_READ_BAD,
} LightsWsEvent;

/** @brief Where the frames from the board have got to. Data payloads are skipped as they arrive. */
typedef struct LightsWsReader {
    uint8_t header[LIGHTS_WS_HEADER_LIMIT];
    size_t header_length;
    bool in_payload;
    uint8_t opcode;
    bool masked;
    uint64_t remaining;
    uint64_t offset;
    uint8_t control[LIGHTS_WS_CONTROL_LIMIT];
    size_t control_length;
} LightsWsReader;

/** @brief Split "host" or "host:port" into the host and the port, 80 when it has none. False when it can't be used. */
bool lights_ws_address(const char *address, char host[LIGHTS_WS_HOST_SIZE], uint16_t *port);

/** @brief The Sec-WebSocket-Key for 16 random bytes, in base64. */
void lights_ws_key(const uint8_t random[LIGHTS_WS_KEY_BYTES], char out[LIGHTS_WS_KEY_SIZE]);

/** @brief The upgrade request for /ws on @p address. @return Its length, or 0 when it doesn't fit in @p size. */
size_t lights_ws_request(char *out, size_t size, const char *address, const char *key);

/** @brief Where the server's handshake ends, just past its blank line, or 0 while it hasn't arrived. */
size_t lights_ws_head_end(const char *data, size_t length);

/** @brief The handshake's status line says 101 Switching Protocols. */
bool lights_ws_head_accepted(const char *data, size_t length);

/**
 * @brief A whole masked client frame.
 * @return Its length, or 0 when it doesn't fit in @p size.
 */
size_t lights_ws_frame(
    uint8_t *out,
    size_t size,
    LightsWsOpcode opcode,
    const uint8_t *payload,
    size_t length,
    const uint8_t mask[LIGHTS_WS_MASK_BYTES]
);

void lights_ws_reader_init(LightsWsReader *reader);

/**
 * @brief Read what came from the board, up to the first thing that needs an answer.
 * @param used Receives how many bytes were read; read the rest after answering.
 */
LightsWsEvent lights_ws_read(LightsWsReader *reader, const uint8_t *data, size_t length, size_t *used);

#endif
