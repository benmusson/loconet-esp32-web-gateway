/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "array_count.h"
#include "perf_counters.h"
#include "web_server.h"

#include "esp_log.h"
#include "lwip/sockets.h"
#include "sdkconfig.h"
#include "web_server_sessions.h"

#define WEB_SERVER_RESERVED_SOCKETS 7

static const char *TAG = "web_server";

typedef esp_err_t (*WebServerHandler)(httpd_req_t *req);

static void web_server_allow_any_origin(httpd_req_t *const req) {
    httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
}

typedef struct WebServerGroup {
    const char *prefix;
    PerfTimer timer;
} WebServerGroup;

static const WebServerGroup web_server_groups[] = {
    {"/api/train", PERF_TIMER_HTTP_TRAIN},
    {"/api/village", PERF_TIMER_HTTP_VILLAGE},
    {"/api/lights", PERF_TIMER_HTTP_LIGHTS},
    {"/api/system", PERF_TIMER_HTTP_SYSTEM},
    {"/api/status", PERF_TIMER_HTTP_SYSTEM},
};

static PerfTimer web_server_timer(const char *const uri) {
    for (size_t i = 0; i < ARRAY_COUNT(web_server_groups); i++) {
        if (strncmp(uri, web_server_groups[i].prefix, strlen(web_server_groups[i].prefix)) == 0) {
            return web_server_groups[i].timer;
        }
    }
    return PERF_TIMER_HTTP_LAYOUT;
}

#define WEB_SERVER_SCRATCH_ALIGN 8

typedef struct WebServerTask {
    ApiCodecWriter writer;
    _Alignas(WEB_SERVER_SCRATCH_ALIGN) uint8_t scratch[WEB_SERVER_SCRATCH_SIZE];
    size_t used;
} WebServerTask;

static WebServerTask web_server_task;

ApiCodecWriter *web_server_writer(void) {
    return &web_server_task.writer;
}

void *web_server_scratch(const size_t size) {
    const size_t rounded = (size + WEB_SERVER_SCRATCH_ALIGN - 1) & ~(size_t)(WEB_SERVER_SCRATCH_ALIGN - 1);
    if (rounded > WEB_SERVER_SCRATCH_SIZE - web_server_task.used) return NULL;
    void *const block = &web_server_task.scratch[web_server_task.used];
    web_server_task.used += rounded;
    return block;
}

static esp_err_t web_server_run(httpd_req_t *const req) {
    web_server_task.used = 0;
    const WebServerHandler handler = (WebServerHandler)req->user_ctx;
    return handler(req);
}

static esp_err_t web_server_websocket_handler(httpd_req_t *const req) {
    const esp_err_t result = web_server_run(req);
    if (req->method == HTTP_GET && result == ESP_OK) web_server_websocket_opened(req);
    web_server_websocket_outrank_requests(req->handle);
    return result;
}

static esp_err_t web_server_route_handler(httpd_req_t *const req) {
    const int64_t started_us = perf_now_us();
    web_server_allow_any_origin(req);
    const esp_err_t result = web_server_run(req);
    web_server_websocket_outrank_requests(req->handle);
    perf_time(web_server_timer(req->uri), started_us);
    return result;
}

static esp_err_t web_server_preflight(httpd_req_t *const req) {
    httpd_resp_set_hdr(req, "Access-Control-Allow-Methods", "GET, PUT, POST, PATCH, DELETE, OPTIONS");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Headers", "Content-Type");
    return web_server_send_no_content(req);
}

static esp_err_t web_server_send_without_delay(const httpd_handle_t server, const int sockfd) {
    (void)server;
    const int enabled = 1;
    setsockopt(sockfd, IPPROTO_TCP, TCP_NODELAY, &enabled, sizeof(enabled));
    return ESP_OK;
}

esp_err_t web_server_start(httpd_handle_t *const out, const size_t routes) {
    web_server_broadcasts_init();
    httpd_config_t config = HTTPD_DEFAULT_CONFIG();
    config.uri_match_fn = httpd_uri_match_wildcard;
    config.lru_purge_enable = true;
    config.max_open_sockets = CONFIG_LWIP_MAX_SOCKETS - WEB_SERVER_RESERVED_SOCKETS;
    config.max_uri_handlers = routes + WEB_SERVER_OWN_HANDLERS;
    config.stack_size = WEB_SERVER_STACK_SIZE;
    config.open_fn = web_server_send_without_delay;
    const esp_err_t started = httpd_start(out, &config);
    if (started != ESP_OK) return started;
    const httpd_uri_t preflight = {.uri = "/*", .method = HTTP_OPTIONS, .handler = web_server_preflight};
    return web_server_register(*out, &preflight, 1);
}

static esp_err_t web_server_register_one(const httpd_handle_t server, const httpd_uri_t *const route) {
    httpd_uri_t wrapped = *route;
    wrapped.handler = route->is_websocket ? web_server_websocket_handler : web_server_route_handler;
    wrapped.user_ctx = (void *)route->handler;
    return httpd_register_uri_handler(server, &wrapped);
}

esp_err_t web_server_register(const httpd_handle_t server, const httpd_uri_t *const routes, const size_t count) {
    for (size_t i = 0; i < count; i++) {
        const esp_err_t result = web_server_register_one(server, &routes[i]);
        if (result != ESP_OK) {
            ESP_LOGE(TAG, "Couldn't register %s: %s", routes[i].uri, esp_err_to_name(result));
            return result;
        }
    }
    return ESP_OK;
}
