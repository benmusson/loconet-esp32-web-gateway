/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "web_server.h"

#include "sdkconfig.h"

#define WEB_SERVER_RESERVED_SOCKETS 7
#define WEB_SERVER_STACK_SIZE 8192
#define WEB_SERVER_MAX_ROUTES 48

typedef esp_err_t (*WebServerHandler)(httpd_req_t *req);

static void web_server_allow_any_origin(httpd_req_t *const req) {
    httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
}

static esp_err_t web_server_closing_handler(httpd_req_t *const req) {
    const WebServerHandler handler = (WebServerHandler)req->user_ctx;
    httpd_resp_set_hdr(req, "Connection", "close");
    web_server_allow_any_origin(req);
    const esp_err_t result = handler(req);
    httpd_sess_trigger_close(req->handle, httpd_req_to_sockfd(req));
    return result;
}

static esp_err_t web_server_preflight(httpd_req_t *const req) {
    web_server_allow_any_origin(req);
    httpd_resp_set_hdr(req, "Access-Control-Allow-Methods", "GET, PUT, POST, PATCH, DELETE, OPTIONS");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Headers", "Content-Type");
    return web_server_send_no_content(req);
}

esp_err_t web_server_start(httpd_handle_t *const out) {
    httpd_config_t config = HTTPD_DEFAULT_CONFIG();
    config.uri_match_fn = httpd_uri_match_wildcard;
    config.lru_purge_enable = true;
    config.max_open_sockets = CONFIG_LWIP_MAX_SOCKETS - WEB_SERVER_RESERVED_SOCKETS;
    config.max_uri_handlers = WEB_SERVER_MAX_ROUTES;
    config.stack_size = WEB_SERVER_STACK_SIZE;
    const esp_err_t started = httpd_start(out, &config);
    if (started != ESP_OK) {
        return started;
    }
    const httpd_uri_t preflight = {.uri = "/*", .method = HTTP_OPTIONS, .handler = web_server_preflight};
    return httpd_register_uri_handler(*out, &preflight);
}

static esp_err_t web_server_register_one(const httpd_handle_t server, const httpd_uri_t *const route) {
    if (route->is_websocket) {
        return httpd_register_uri_handler(server, route);
    }
    const httpd_uri_t closing = {
        .uri = route->uri,
        .method = route->method,
        .handler = web_server_closing_handler,
        .user_ctx = (void *)route->handler,
    };
    return httpd_register_uri_handler(server, &closing);
}

esp_err_t web_server_register(const httpd_handle_t server, const httpd_uri_t *const routes, const size_t count) {
    for (size_t i = 0; i < count; i++) {
        const esp_err_t result = web_server_register_one(server, &routes[i]);
        if (result != ESP_OK) {
            return result;
        }
    }
    return ESP_OK;
}
