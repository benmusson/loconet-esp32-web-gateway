#pragma once

#include <stddef.h>

#include "esp_err.h"
#include "esp_http_server.h"

esp_err_t http_server_start(void);

/* Register a plain HTTP route whose connection is closed after the response
 * ("Connection: close"). Browsers otherwise keep idle keep-alive connections open,
 * which exhausts the server's few sockets and gets the live WebSocket evicted. */
esp_err_t http_server_register_route(httpd_handle_t server, const httpd_uri_t *route);

/* Send a text frame to every connected /api/events WebSocket client.
 * The payload is copied; safe to call from any task. */
void http_server_ws_broadcast(const char *payload, size_t len);

int http_server_ws_client_count(void);
