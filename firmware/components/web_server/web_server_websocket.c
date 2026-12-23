/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "sdkconfig.h"
#include "web_server.h"
#include "web_server_sessions.h"
#include "perf_counters.h"

#define WEB_SERVER_FRAME_DISCARD_SIZE 128

typedef struct WebServerBroadcast {
    httpd_handle_t server;
    size_t size;
    char text[];
} WebServerBroadcast;

static size_t web_server_clients(const httpd_handle_t server, int *const fds) {
    size_t count = CONFIG_LWIP_MAX_SOCKETS;
    if (httpd_get_client_list(server, &count, fds) != ESP_OK) return 0;
    return count;
}

static bool web_server_is_websocket(const httpd_handle_t server, const int fd) {
    return httpd_ws_get_fd_info(server, fd) == HTTPD_WS_CLIENT_WEBSOCKET;
}

size_t web_server_websocket_count(const httpd_handle_t server) {
    int fds[CONFIG_LWIP_MAX_SOCKETS];
    const size_t clients = web_server_clients(server, fds);
    size_t websockets = 0;
    for (size_t i = 0; i < clients; i++) {
        if (web_server_is_websocket(server, fds[i])) websockets++;
    }
    return websockets;
}

void web_server_websocket_outrank_requests(const httpd_handle_t server) {
    int fds[CONFIG_LWIP_MAX_SOCKETS];
    const size_t clients = web_server_clients(server, fds);
    for (size_t i = 0; i < clients; i++) {
        if (web_server_is_websocket(server, fds[i])) httpd_sess_update_lru_counter(server, fds[i]);
    }
}

static httpd_ws_frame_t web_server_text_frame(const char *const text, const size_t size) {
    const httpd_ws_frame_t frame = {
        .final = true,
        .type = HTTPD_WS_TYPE_TEXT,
        .payload = (uint8_t *)text,
        .len = size,
    };
    return frame;
}

static void web_server_broadcast_work(void *const argument) {
    WebServerBroadcast *const broadcast = argument;
    int fds[CONFIG_LWIP_MAX_SOCKETS];
    const size_t clients = web_server_clients(broadcast->server, fds);
    httpd_ws_frame_t frame = web_server_text_frame(broadcast->text, broadcast->size);
    for (size_t i = 0; i < clients; i++) {
        if (!web_server_is_websocket(broadcast->server, fds[i])) continue;
        if (httpd_ws_send_frame_async(broadcast->server, fds[i], &frame) == ESP_OK) {
            httpd_sess_update_lru_counter(broadcast->server, fds[i]);
        }
    }
    perf_free(broadcast);
}

void web_server_websocket_broadcast(const httpd_handle_t server, const ApiCodecWrite write, const void *const value) {
    if (web_server_websocket_count(server) == 0) return;
    const int64_t started_us = perf_now_us();
    size_t size = 0;
    const bool counted = api_codec_measure(write, value, PERF_TAG_EVENTS, &size);
    WebServerBroadcast *const broadcast =
        counted ? perf_malloc(PERF_TAG_EVENTS, sizeof(WebServerBroadcast) + size) : NULL;
    if (broadcast) *broadcast = (WebServerBroadcast){.server = server, .size = size};
    const bool filled = broadcast && api_codec_fill(write, value, PERF_TAG_EVENTS, broadcast->text, size);
    if (broadcast && (!filled || httpd_queue_work(server, web_server_broadcast_work, broadcast) != ESP_OK)) {
        perf_free(broadcast);
    }
    perf_time(PERF_TIMER_EVENT_BROADCAST, started_us);
}

typedef struct WebServerFragments {
    httpd_req_t *req;
    bool started;
} WebServerFragments;

static bool web_server_send_fragment(void *const context, const char *const text, const size_t length) {
    WebServerFragments *const fragments = context;
    httpd_ws_frame_t frame = {
        .final = false,
        .fragmented = true,
        .type = fragments->started ? HTTPD_WS_TYPE_CONTINUE : HTTPD_WS_TYPE_TEXT,
        .payload = (uint8_t *)text,
        .len = length,
    };
    fragments->started = true;
    return httpd_ws_send_frame(fragments->req, &frame) == ESP_OK;
}

esp_err_t web_server_websocket_send(httpd_req_t *const req, const ApiCodecWrite write, const void *const value) {
    WebServerFragments fragments = {.req = req, .started = false};
    const ApiCodecStreamed sent =
        api_codec_stream(write, value, web_server_send_fragment, &fragments, PERF_TAG_EVENTS, NULL);
    if (sent == API_CODEC_STREAM_NO_MEMORY) return ESP_ERR_NO_MEM;
    if (sent != API_CODEC_STREAMED) return ESP_FAIL;
    httpd_ws_frame_t last = {
        .final = true,
        .fragmented = true,
        .type = fragments.started ? HTTPD_WS_TYPE_CONTINUE : HTTPD_WS_TYPE_TEXT,
        .payload = NULL,
        .len = 0,
    };
    return httpd_ws_send_frame(req, &last);
}

esp_err_t web_server_websocket_discard(httpd_req_t *const req) {
    httpd_ws_frame_t frame = {.type = HTTPD_WS_TYPE_TEXT};
    const esp_err_t header = httpd_ws_recv_frame(req, &frame, 0);
    if (header != ESP_OK || frame.len == 0) return header;
    if (frame.len > WEB_SERVER_FRAME_DISCARD_SIZE) return ESP_ERR_INVALID_SIZE;
    uint8_t payload[WEB_SERVER_FRAME_DISCARD_SIZE];
    frame.payload = payload;
    const esp_err_t result = httpd_ws_recv_frame(req, &frame, frame.len);
    if (result == ESP_OK) httpd_sess_update_lru_counter(req->handle, httpd_req_to_sockfd(req));
    return result;
}
