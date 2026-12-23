/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "perf_counters.h"
#include "sdkconfig.h"
#include "web_server.h"
#include "web_server_sessions.h"

typedef struct WebServerSlot {
    httpd_handle_t server;
    size_t size;
    bool busy;
    char text[WEB_SERVER_BROADCAST_SIZE];
} WebServerSlot;

typedef struct WebServerBroadcasts {
    WebServerSlot slots[WEB_SERVER_BROADCAST_SLOTS];
    ApiCodecWriter writer;
    SemaphoreHandle_t lock;
    StaticSemaphore_t lock_storage;
    uint32_t drops;
    bool resync;
} WebServerBroadcasts;

static WebServerBroadcasts web_server_broadcasts;

void web_server_broadcasts_init(void) {
    web_server_broadcasts.lock = xSemaphoreCreateMutexStatic(&web_server_broadcasts.lock_storage);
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

static void web_server_send_slot(const WebServerSlot *const slot) {
    int fds[CONFIG_LWIP_MAX_SOCKETS];
    const size_t clients = web_server_clients(slot->server, fds);
    httpd_ws_frame_t frame = {
        .final = true,
        .type = HTTPD_WS_TYPE_TEXT,
        .payload = (uint8_t *)slot->text,
        .len = slot->size,
    };
    for (size_t i = 0; i < clients; i++) {
        if (!web_server_is_websocket(slot->server, fds[i])) continue;
        if (httpd_ws_send_frame_async(slot->server, fds[i], &frame) == ESP_OK) {
            httpd_sess_update_lru_counter(slot->server, fds[i]);
        }
    }
}

static void web_server_broadcast_work(void *const argument) {
    WebServerSlot *const slot = argument;
    web_server_send_slot(slot);
    web_server_broadcasts_take();
    slot->busy = false;
    const bool resync = web_server_broadcasts.resync;
    web_server_broadcasts.resync = false;
    web_server_broadcasts_give();
    if (resync) web_server_close_websockets(slot->server);
}

static void web_server_drop_locked(void) {
    web_server_broadcasts.drops++;
    web_server_broadcasts.resync = true;
}

static WebServerSlot *web_server_free_slot(void) {
    for (size_t i = 0; i < WEB_SERVER_BROADCAST_SLOTS; i++) {
        if (!web_server_broadcasts.slots[i].busy) return &web_server_broadcasts.slots[i];
    }
    return NULL;
}

static WebServerSlot *web_server_fill_slot(
    const httpd_handle_t server,
    const ApiCodecWrite write,
    const void *const value
) {
    WebServerSlot *const slot = web_server_free_slot();
    if (!slot) return NULL;
    size_t size = 0;
    const bool filled =
        api_codec_fill(&web_server_broadcasts.writer, write, value, slot->text, sizeof(slot->text), &size);
    if (!filled) return NULL;
    slot->server = server;
    slot->size = size;
    slot->busy = true;
    return slot;
}

void web_server_websocket_broadcast(const httpd_handle_t server, const ApiCodecWrite write, const void *const value) {
    if (web_server_websocket_count(server) == 0) return;
    const int64_t started_us = perf_now_us();
    web_server_broadcasts_take();
    WebServerSlot *const slot = web_server_fill_slot(server, write, value);
    if (!slot) web_server_drop_locked();
    web_server_broadcasts_give();
    if (slot && httpd_queue_work(server, web_server_broadcast_work, slot) != ESP_OK) {
        web_server_broadcasts_take();
        slot->busy = false;
        web_server_drop_locked();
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
