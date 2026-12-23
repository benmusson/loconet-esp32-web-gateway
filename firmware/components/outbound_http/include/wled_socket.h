/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file wled_socket.h
 * @brief The WebSocket to the WLED board, on a plain socket. Whatever the board sends, from its first state after the
 *        handshake on, is read in small pieces and skipped, so memory stays the same however much it sends.
 */

#ifndef WLED_SOCKET_H
#define WLED_SOCKET_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "wled_message.h"
#include "wled_ws.h"

#define WLED_SOCKET_FRAME_LIMIT 8
#define WLED_SOCKET_BUFFER_SIZE (WLED_MESSAGE_LIMIT + WLED_SOCKET_FRAME_LIMIT)

typedef struct WledSocket {
    int fd;
    uint32_t (*random)(void);
    WledWsReader reader;
    uint8_t buffer[WLED_SOCKET_BUFFER_SIZE];
} WledSocket;

/** @brief Not open, with @p random for the handshake key and the frame masks. */
void wled_socket_init(WledSocket *socket, uint32_t (*random)(void));

/** @brief Connect to ws://address/ws and finish the handshake within @p timeout_ms for each step. */
bool wled_socket_open(WledSocket *socket, const char *address, uint32_t timeout_ms);

bool wled_socket_is_open(const WledSocket *socket);

/** @brief Send one text message of at most WLED_MESSAGE_LIMIT bytes, waiting up to the open timeout. */
bool wled_socket_send_text(WledSocket *socket, const char *text, size_t length);

/** @brief Read and skip what the board has sent, answering pings, without waiting. False once the socket is gone. */
bool wled_socket_poll(WledSocket *socket);

void wled_socket_close(WledSocket *socket);

#endif
