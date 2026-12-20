#pragma once

#include <stddef.h>

#include "esp_err.h"

esp_err_t http_server_start(void);

/* Send a text frame to every connected /api/events WebSocket client.
 * The payload is copied; safe to call from any task. */
void http_server_ws_broadcast(const char *payload, size_t len);

int http_server_ws_client_count(void);
