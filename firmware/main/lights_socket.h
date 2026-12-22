/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file lights_socket.h
 * @brief The WebSocket to the WLED board, on a plain socket. Whatever the board sends, from its first state after the
 *        handshake on, is read in small pieces and skipped, so memory stays the same however much it sends.
 */

#ifndef LIGHTS_SOCKET_H
#define LIGHTS_SOCKET_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "lights.h"
#include "lights_ws.h"

#define LIGHTS_SOCKET_FRAME_LIMIT 8
#define LIGHTS_SOCKET_BUFFER_SIZE (LIGHTS_MESSAGE_LIMIT + LIGHTS_SOCKET_FRAME_LIMIT)

typedef struct LightsSocket {
    int fd;
    uint32_t (*random)(void);
    LightsWsReader reader;
    uint8_t buffer[LIGHTS_SOCKET_BUFFER_SIZE];
} LightsSocket;

/** @brief Not open, with @p random for the handshake key and the frame masks. */
void lights_socket_init(LightsSocket *socket, uint32_t (*random)(void));

/** @brief Connect to ws://address/ws and finish the handshake within @p timeout_ms for each step. */
bool lights_socket_open(LightsSocket *socket, const char *address, uint32_t timeout_ms);

bool lights_socket_is_open(const LightsSocket *socket);

/** @brief Send one text message of at most LIGHTS_MESSAGE_LIMIT bytes, waiting up to the open timeout. */
bool lights_socket_send_text(LightsSocket *socket, const char *text, size_t length);

/** @brief Read and skip what the board has sent, answering pings, without waiting. False once the socket is gone. */
bool lights_socket_poll(LightsSocket *socket);

void lights_socket_close(LightsSocket *socket);

#endif
