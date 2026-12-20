/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "events.h"

#include <stdlib.h>

#include "api_routes.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "gateway.h"
#include "json_event.h"
#include "json_status.h"
#include "status.h"
#include "web_server.h"

#define EVENTS_STATUS_INTERVAL_US (5 * 1000 * 1000)

static const char *TAG = "events";

static httpd_handle_t events_server;

uint32_t events_clients(void) {
    return events_server ? (uint32_t)web_server_websocket_count(events_server) : 0;
}

void events_publish(cJSON *const event) {
    if (events_server && web_server_websocket_count(events_server) > 0) {
        char *const text = cJSON_PrintUnformatted(event);
        if (text) {
            web_server_websocket_broadcast(events_server, text);
        }
        free(text);
    }
    cJSON_Delete(event);
}

static void events_publish_status(void *const argument) {
    (void)argument;
    if (events_clients() == 0) {
        return;
    }
    Status status;
    status_read(&status, events_clients());
    events_publish(json_event("status", "status", json_status(&status)));
}

esp_err_t events_start(const httpd_handle_t server) {
    events_server = server;
    const esp_timer_create_args_t args = {.callback = events_publish_status, .name = "events_status"};
    esp_timer_handle_t timer;
    const esp_err_t created = esp_timer_create(&args, &timer);
    return created == ESP_OK ? esp_timer_start_periodic(timer, EVENTS_STATUS_INTERVAL_US) : created;
}

static esp_err_t events_send_snapshot(httpd_req_t *const req) {
    Status status;
    status_read(&status, events_clients());
    const GatewayState *const state = gateway_lock();
    cJSON *const snapshot = json_snapshot(state, &status, gateway_now_ms());
    gateway_unlock();
    char *const text = cJSON_PrintUnformatted(snapshot);
    cJSON_Delete(snapshot);
    if (!text) {
        return ESP_ERR_NO_MEM;
    }
    const esp_err_t result = web_server_websocket_send(req, text);
    free(text);
    ESP_LOGI(TAG, "Client connected, %u now", (unsigned)events_clients());
    return result;
}

esp_err_t api_events(httpd_req_t *const req) {
    if (req->method == HTTP_GET) {
        return events_send_snapshot(req);
    }
    return web_server_websocket_discard(req);
}
