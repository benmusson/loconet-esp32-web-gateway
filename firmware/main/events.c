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
#include "perf_counters.h"

#define EVENTS_STATUS_INTERVAL_US (5 * 1000 * 1000)

static const char *TAG = "events";

static httpd_handle_t events_server;

uint32_t events_clients(void) {
    return events_server ? (uint32_t)web_server_websocket_count(events_server) : 0;
}

void events_publish(const ApiEvent *const event) {
    if (events_clients() == 0) return;
    web_server_websocket_broadcast(events_server, api_event_write, event);
}

static void events_publish_status(void *const argument) {
    (void)argument;
    if (events_clients() == 0) return;
    ApiEvent *const event = perf_calloc(PERF_TAG_EVENTS, 1, sizeof(ApiEvent));
    if (!event) return;
    event->type = API_EVENT_STATUS;
    status_read(&event->as.status.status, events_clients());
    events_publish(event);
    perf_free(event);
}

esp_err_t events_start(const httpd_handle_t server) {
    events_server = server;
    const esp_timer_create_args_t args = {.callback = events_publish_status, .name = "events_status"};
    esp_timer_handle_t timer;
    const esp_err_t created = esp_timer_create(&args, &timer);
    return created == ESP_OK ? esp_timer_start_periodic(timer, EVENTS_STATUS_INTERVAL_US) : created;
}

static bool events_write_snapshot(const void *const value, ApiCodecWriter *const writer) {
    return api_codec_write(&api_snapshot_codec, value, writer, NULL);
}

typedef struct EventsSnapshot {
    Status status;
    ApiMapSnapshotCursors cursors;
    ApiSnapshot snapshot;
} EventsSnapshot;

static esp_err_t events_send_snapshot(httpd_req_t *const req) {
    EventsSnapshot *const parts = perf_malloc(PERF_TAG_EVENTS, sizeof(EventsSnapshot));
    GatewayState *const state = parts ? gateway_copy() : NULL;
    if (!state) {
        perf_free(parts);
        return ESP_ERR_NO_MEM;
    }
    status_read(&parts->status, events_clients());
    api_map_snapshot(state, &parts->status, device_uptime_ms(), &parts->cursors, &parts->snapshot);
    gateway_lights_status(&parts->snapshot.lights);
    const esp_err_t result = web_server_websocket_send(req, events_write_snapshot, &parts->snapshot);
    perf_free(state);
    perf_free(parts);
    ESP_LOGI(TAG, "Client connected, %u now", (unsigned)events_clients());
    return result;
}

esp_err_t api_events(httpd_req_t *const req) {
    if (req->method == HTTP_GET) return events_send_snapshot(req);
    return web_server_websocket_discard(req);
}
