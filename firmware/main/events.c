/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "events.h"

#include <stdlib.h>

#include "api_map_snapshot.h"
#include "api_routes.h"
#include "device.h"
#include "esp_log.h"
#include "esp_timer.h"
#include "gateway.h"
#include "gateway_lights.h"
#include "status.h"
#include "web_server.h"

#define EVENTS_STATUS_INTERVAL_US (5 * 1000 * 1000)

static const char *TAG = "events";

static httpd_handle_t events_server;

uint32_t events_clients(void) {
    return events_server ? (uint32_t)web_server_websocket_count(events_server) : 0;
}

void events_publish(const ApiEvent *const event) {
    if (events_clients() == 0) return;
    char *const text = api_codec_print(api_event_to_json(event));
    if (text) web_server_websocket_broadcast(events_server, text);
    free(text);
}

static void events_publish_status(void *const argument) {
    (void)argument;
    if (events_clients() == 0) return;
    ApiEvent *const event = calloc(1, sizeof(ApiEvent));
    if (!event) return;
    event->type = API_EVENT_STATUS;
    status_read(&event->as.status.status, events_clients());
    events_publish(event);
    free(event);
}

esp_err_t events_start(const httpd_handle_t server) {
    events_server = server;
    const esp_timer_create_args_t args = {.callback = events_publish_status, .name = "events_status"};
    esp_timer_handle_t timer;
    const esp_err_t created = esp_timer_create(&args, &timer);
    return created == ESP_OK ? esp_timer_start_periodic(timer, EVENTS_STATUS_INTERVAL_US) : created;
}

static char *events_snapshot_text(const Status *const status) {
    GatewayState *const state = gateway_copy();
    if (!state) return NULL;
    ApiMapSnapshotCursors cursors;
    ApiSnapshot snapshot;
    api_map_snapshot(state, status, device_uptime_ms(), &cursors, &snapshot);
    gateway_lights_status(&snapshot.lights);
    char *const text = api_codec_print(api_snapshot_to_json(&snapshot));
    free(state);
    return text;
}

static esp_err_t events_send_snapshot(httpd_req_t *const req) {
    Status status;
    status_read(&status, events_clients());
    char *const text = events_snapshot_text(&status);
    if (!text) return ESP_ERR_NO_MEM;
    const esp_err_t result = web_server_websocket_send(req, text);
    free(text);
    ESP_LOGI(TAG, "Client connected, %u now", (unsigned)events_clients());
    return result;
}

esp_err_t api_events(httpd_req_t *const req) {
    if (req->method == HTTP_GET) return events_send_snapshot(req);
    return web_server_websocket_discard(req);
}
