/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "lwip/sockets.h"

#include "sdkconfig.h"
#include "web_server.h"
#include "web_server_sessions.h"

#define WEB_SERVER_FRAME_DISCARD_SIZE 128
#define WEB_SERVER_STREAM_SEND_TIMEOUT_MS 1000
#define WEB_SERVER_MS_PER_S 1000
#define WEB_SERVER_US_PER_MS 1000

size_t web_server_clients(const httpd_handle_t server, int *const fds) {
    size_t count = CONFIG_LWIP_MAX_SOCKETS;
    if (httpd_get_client_list(server, &count, fds) != ESP_OK) return 0;
    return count;
}

bool web_server_is_websocket(const httpd_handle_t server, const int fd) {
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

void web_server_websocket_opened(httpd_req_t *const req) {
    const struct timeval timeout = {
        .tv_sec = WEB_SERVER_STREAM_SEND_TIMEOUT_MS / WEB_SERVER_MS_PER_S,
        .tv_usec = (WEB_SERVER_STREAM_SEND_TIMEOUT_MS % WEB_SERVER_MS_PER_S) * WEB_SERVER_US_PER_MS,
    };
    setsockopt(httpd_req_to_sockfd(req), SOL_SOCKET, SO_SNDTIMEO, &timeout, sizeof(timeout));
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
    if (!api_codec_stream(web_server_writer(), write, value, web_server_send_fragment, &fragments)) return ESP_FAIL;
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
