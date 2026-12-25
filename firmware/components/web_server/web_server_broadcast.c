/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "frame_ring.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "perf_counters.h"
#include "sdkconfig.h"
#include "web_server.h"
#include "web_server_sessions.h"

typedef struct WebServerBroadcasts {
    _Alignas(4) uint8_t bytes[WEB_SERVER_BROADCAST_BYTES];
    FrameRing ring;
    ApiCodecWriter writer;
    SemaphoreHandle_t lock;
    StaticSemaphore_t lock_storage;
    uint32_t drops;
    bool queued;
    bool resync;
} WebServerBroadcasts;

static WebServerBroadcasts web_server_broadcasts;

void web_server_broadcasts_init(void) {
    WebServerBroadcasts *const broadcasts = &web_server_broadcasts;
    broadcasts->lock = xSemaphoreCreateMutexStatic(&broadcasts->lock_storage);
    frame_ring_init(&broadcasts->ring, broadcasts->bytes, sizeof(broadcasts->bytes), WEB_SERVER_BROADCAST_SIZE);
}

static void web_server_broadcasts_take(void) {
    xSemaphoreTake(web_server_broadcasts.lock, portMAX_DELAY);
}

static void web_server_broadcasts_give(void) {
    xSemaphoreGive(web_server_broadcasts.lock);
}

static void web_server_close_websockets(const httpd_handle_t server) {
    int fds[CONFIG_LWIP_MAX_SOCKETS];
    const size_t clients = web_server_clients(server, fds);
    for (size_t i = 0; i < clients; i++) {
        if (web_server_is_websocket(server, fds[i])) httpd_sess_trigger_close(server, fds[i]);
    }
}

typedef struct WebServerStalled {
    int fds[CONFIG_LWIP_MAX_SOCKETS];
    size_t count;
} WebServerStalled;

static bool web_server_stalled_has(const WebServerStalled *const stalled, const int fd) {
    for (size_t i = 0; i < stalled->count; i++) {
        if (stalled->fds[i] == fd) return true;
    }
    return false;
}

static void web_server_stall(const httpd_handle_t server, WebServerStalled *const stalled, const int fd) {
    httpd_sess_trigger_close(server, fd);
    if (stalled->count < CONFIG_LWIP_MAX_SOCKETS) stalled->fds[stalled->count++] = fd;
}

static void web_server_send_text(
    const httpd_handle_t server,
    const char *const text,
    const size_t size,
    WebServerStalled *const stalled
) {
    int fds[CONFIG_LWIP_MAX_SOCKETS];
    const size_t clients = web_server_clients(server, fds);
    httpd_ws_frame_t frame = {
        .final = true,
        .type = HTTPD_WS_TYPE_TEXT,
        .payload = (uint8_t *)text,
        .len = size,
    };
    for (size_t i = 0; i < clients; i++) {
        if (!web_server_is_websocket(server, fds[i]) || web_server_stalled_has(stalled, fds[i])) continue;
        if (httpd_ws_send_frame_async(server, fds[i], &frame) == ESP_OK) {
            httpd_sess_update_lru_counter(server, fds[i]);
        } else {
            web_server_stall(server, stalled, fds[i]);
        }
    }
}

static bool web_server_next_text(const char **const text, size_t *const size, bool *const resync) {
    web_server_broadcasts_take();
    const bool found = frame_ring_peek(&web_server_broadcasts.ring, text, size);
    if (!found) {
        web_server_broadcasts.queued = false;
        *resync = web_server_broadcasts.resync;
        web_server_broadcasts.resync = false;
    }
    web_server_broadcasts_give();
    return found;
}

static void web_server_sent_text(void) {
    web_server_broadcasts_take();
    frame_ring_pop(&web_server_broadcasts.ring);
    web_server_broadcasts_give();
}

static void web_server_broadcast_work(void *const argument) {
    const httpd_handle_t server = argument;
    const char *text = NULL;
    size_t size = 0;
    bool resync = false;
    WebServerStalled stalled = {.count = 0};
    while (web_server_next_text(&text, &size, &resync)) {
        web_server_send_text(server, text, size, &stalled);
        web_server_sent_text();
    }
    if (resync) web_server_close_websockets(server);
}

static bool web_server_push_locked(const httpd_handle_t server, const ApiCodecWrite write, const void *const value) {
    WebServerBroadcasts *const broadcasts = &web_server_broadcasts;
    if (!frame_ring_push(&broadcasts->ring, &broadcasts->writer, write, value)) {
        broadcasts->drops++;
        broadcasts->resync = true;
    }
    const bool queue = !broadcasts->queued;
    broadcasts->queued = true;
    return queue;
}

void web_server_websocket_broadcast(const httpd_handle_t server, const ApiCodecWrite write, const void *const value) {
    if (web_server_websocket_count(server) == 0) return;
    const int64_t started_us = perf_now_us();
    web_server_broadcasts_take();
    const bool queue = web_server_push_locked(server, write, value);
    web_server_broadcasts_give();
    if (queue && httpd_queue_work(server, web_server_broadcast_work, server) != ESP_OK) {
        web_server_broadcasts_take();
        web_server_broadcasts.queued = false;
        web_server_broadcasts_give();
    }
    perf_time(PERF_TIMER_EVENT_BROADCAST, started_us);
}

uint32_t web_server_broadcast_drops(void) {
    web_server_broadcasts_take();
    const uint32_t drops = web_server_broadcasts.drops;
    web_server_broadcasts_give();
    return drops;
}
