/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef WEB_SERVER_SESSIONS_H
#define WEB_SERVER_SESSIONS_H

#include "esp_http_server.h"

/**
 * @brief Mark every WebSocket session as used more recently than any finished request, so that when all sessions
 *        are taken the server closes an idle keep-alive connection before a live event stream.
 */
void web_server_websocket_outrank_requests(httpd_handle_t server);

#endif
