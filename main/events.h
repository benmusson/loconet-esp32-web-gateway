/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef EVENTS_H
#define EVENTS_H

#include "cJSON.h"
#include "esp_err.h"
#include "esp_http_server.h"

/** @brief Start sending a status event every 5 s to WebSocket clients of @p server. */
esp_err_t events_start(httpd_handle_t server);

/** @brief Send @p event to every WebSocket client. Takes ownership. A GatewayEventSink. */
void events_publish(cJSON *event);

/** @brief The number of WebSocket clients. */
uint32_t events_clients(void);

#endif
