/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef WEB_SERVER_SESSIONS_H
#define WEB_SERVER_SESSIONS_H

#include <stdbool.h>
#include <stddef.h>

#include "api_codec.h"
#include "esp_http_server.h"

/**
 * @brief Mark every WebSocket session as used more recently than any finished request, so that when all sessions
 *        are taken the server closes an idle keep-alive connection before a live event stream.
 */
void web_server_websocket_outrank_requests(httpd_handle_t server);

/**
 * @brief Give a stream that has just opened a short send timeout, so a client that stops reading holds up the
 *        broadcasts for at most WEB_SERVER_STREAM_SEND_TIMEOUT_MS. Page and asset responses keep the server's own.
 */
void web_server_websocket_opened(httpd_req_t *req);

/** @brief Fill @p fds with the server's open sessions; returns how many. */
size_t web_server_clients(httpd_handle_t server, int *fds);

bool web_server_is_websocket(httpd_handle_t server, int fd);

/** @brief Make the broadcast ring ready, before the server starts. */
void web_server_broadcasts_init(void);

/** @brief The writer every response the server's task streams goes through. Only that task may use it. */
ApiCodecWriter *web_server_writer(void);

#endif
