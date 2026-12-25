/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file wled_ws.h
 * @brief The WebSocket client side the gateway needs to talk to WLED: the upgrade request, the end of the server's
 *        handshake, masked frames out, and a reader that skips whatever the board sends without keeping it.
 */

#ifndef WLED_WS_H
#define WLED_WS_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#define WLED_WS_HOST_SIZE 64
#define WLED_WS_KEY_BYTES 16
#define WLED_WS_KEY_SIZE 25
#define WLED_WS_MASK_BYTES 4
#define WLED_WS_HEADER_LIMIT 14
#define WLED_WS_CONTROL_LIMIT 125
#define WLED_WS_DEFAULT_PORT 80

typedef enum WledWsOpcode {
    WLED_WS_CONTINUATION = 0x0,
    WLED_WS_TEXT = 0x1,
    WLED_WS_BINARY = 0x2,
    WLED_WS_CLOSE = 0x8,
    WLED_WS_PING = 0x9,
    WLED_WS_PONG = 0xA,
} WledWsOpcode;

/** @brief What a reader met that needs an answer. */
typedef enum WledWsEvent {
    WLED_WS_READ_ALL = 0,
    /** @brief A ping, whose payload is in the reader's control buffer. */
    WLED_WS_READ_PING,
    WLED_WS_READ_CLOSE,
    /** @brief Not a WebSocket frame a server may send. */
    WLED_WS_READ_BAD,
} WledWsEvent;

/** @brief Where the frames from the board have got to. Data payloads are skipped as they arrive. */
typedef struct WledWsReader {
    uint8_t header[WLED_WS_HEADER_LIMIT];
    size_t header_length;
    bool in_payload;
    uint8_t opcode;
    bool masked;
    uint64_t remaining;
    uint64_t offset;
    uint8_t control[WLED_WS_CONTROL_LIMIT];
    size_t control_length;
} WledWsReader;

/** @brief Split "host" or "host:port" into the host and the port, 80 when it has none. False when it can't be used. */
bool wled_ws_address(const char *address, char host[WLED_WS_HOST_SIZE], uint16_t *port);

/** @brief The Sec-WebSocket-Key for 16 random bytes, in base64. */
void wled_ws_key(const uint8_t random[WLED_WS_KEY_BYTES], char out[WLED_WS_KEY_SIZE]);

/** @brief The upgrade request for /ws on @p address. @return Its length, or 0 when it doesn't fit in @p size. */
size_t wled_ws_request(char *out, size_t size, const char *address, const char *key);

/** @brief Where the server's handshake ends, just past its blank line, or 0 while it hasn't arrived. */
size_t wled_ws_head_end(const char *data, size_t length);

/** @brief The handshake's status line says 101 Switching Protocols. */
bool wled_ws_head_accepted(const char *data, size_t length);

/**
 * @brief A whole masked client frame.
 * @return Its length, or 0 when it doesn't fit in @p size.
 */
size_t wled_ws_frame(
    uint8_t *out,
    size_t size,
    WledWsOpcode opcode,
    const uint8_t *payload,
    size_t length,
    const uint8_t mask[WLED_WS_MASK_BYTES]
);

void wled_ws_reader_init(WledWsReader *reader);

/**
 * @brief Read what came from the board, up to the first thing that needs an answer.
 * @param used Receives how many bytes were read; read the rest after answering.
 */
WledWsEvent wled_ws_read(WledWsReader *reader, const uint8_t *data, size_t length, size_t *used);

#endif
