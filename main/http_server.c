#include <stdlib.h>
#include <string.h>

#include "cJSON.h"
#include "esp_app_desc.h"
#include "esp_heap_caps.h"
#include "esp_http_server.h"
#include "esp_log.h"
#include "esp_system.h"
#include "esp_timer.h"

#include "http_server.h"
#include "loconet_bridge.h"
#include "wifi.h"

static const char *TAG = "http";

#define MAX_BODY_LEN 512

extern const char index_html_start[] asm("_binary_index_html_start");
extern const char index_html_end[] asm("_binary_index_html_end");

static httpd_handle_t s_server;

/* ---------- helpers ---------- */

static void set_cors(httpd_req_t *req) {
    httpd_resp_set_hdr(req, "Access-Control-Allow-Origin", "*");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Methods", "GET, PUT, POST, PATCH, DELETE, OPTIONS");
    httpd_resp_set_hdr(req, "Access-Control-Allow-Headers", "Content-Type");
}

static esp_err_t send_json(httpd_req_t *req, cJSON *root) {
    char *body = cJSON_PrintUnformatted(root);
    cJSON_Delete(root);
    if (!body) return httpd_resp_send_err(req, HTTPD_500_INTERNAL_SERVER_ERROR, "Out of memory");

    set_cors(req);
    httpd_resp_set_type(req, "application/json");
    esp_err_t err = httpd_resp_sendstr(req, body);
    free(body);
    return err;
}

static esp_err_t send_error(httpd_req_t *req, const char *status, const char *message) {
    cJSON *root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "error", message);
    httpd_resp_set_status(req, status);
    return send_json(req, root);
}

static cJSON *read_json_body(httpd_req_t *req) {
    if (req->content_len == 0 || req->content_len > MAX_BODY_LEN) return NULL;

    char buf[MAX_BODY_LEN + 1];
    size_t got = 0;
    while (got < req->content_len) {
        int r = httpd_req_recv(req, buf + got, req->content_len - got);
        if (r == HTTPD_SOCK_ERR_TIMEOUT) continue;
        if (r <= 0) return NULL;
        got += r;
    }
    buf[got] = '\0';
    return cJSON_Parse(buf);
}

/* ---------- static UI ---------- */

static esp_err_t index_get(httpd_req_t *req) {
    httpd_resp_set_type(req, "text/html; charset=utf-8");
    return httpd_resp_send(req, index_html_start, index_html_end - index_html_start - 1);
}

/* ---------- REST ---------- */

static esp_err_t options_any(httpd_req_t *req) {
    set_cors(req);
    httpd_resp_set_status(req, "204 No Content");
    return httpd_resp_send(req, NULL, 0);
}

static esp_err_t status_get(httpd_req_t *req) {
    wifi_status_t ws;
    wifi_get_status(&ws);
    loconet_bridge_stats_t ls;
    loconet_bridge_get_stats(&ls);
    const esp_app_desc_t *app = esp_app_get_description();

    cJSON *root = cJSON_CreateObject();

    cJSON *fw = cJSON_AddObjectToObject(root, "firmware");
    cJSON_AddStringToObject(fw, "project", app->project_name);
    cJSON_AddStringToObject(fw, "version", app->version);
    cJSON_AddStringToObject(fw, "idf", app->idf_ver);
    cJSON_AddStringToObject(fw, "built", app->date);

    cJSON *sys = cJSON_AddObjectToObject(root, "system");
    cJSON_AddNumberToObject(sys, "uptime_ms", (double)(esp_timer_get_time() / 1000));
    cJSON_AddNumberToObject(sys, "free_heap", esp_get_free_heap_size());
    cJSON_AddNumberToObject(sys, "min_free_heap", esp_get_minimum_free_heap_size());

    cJSON *net = cJSON_AddObjectToObject(root, "wifi");
    cJSON_AddStringToObject(net, "hostname", ws.hostname);
    cJSON *sta = cJSON_AddObjectToObject(net, "station");
    cJSON_AddBoolToObject(sta, "configured", ws.sta_configured);
    cJSON_AddBoolToObject(sta, "connected", ws.sta_connected);
    cJSON_AddStringToObject(sta, "ssid", ws.sta_ssid);
    cJSON_AddStringToObject(sta, "ip", ws.sta_ip);
    cJSON_AddNumberToObject(sta, "rssi", ws.sta_rssi);
    cJSON *ap = cJSON_AddObjectToObject(net, "access_point");
    cJSON_AddBoolToObject(ap, "active", ws.ap_active);
    cJSON_AddStringToObject(ap, "ssid", ws.ap_ssid);
    cJSON_AddStringToObject(ap, "ip", ws.ap_ip);

    cJSON *ln = cJSON_AddObjectToObject(root, "loconet");
    cJSON_AddNumberToObject(ln, "rx_packets", ls.rx_packets);
    cJSON_AddNumberToObject(ln, "rx_dropped", ls.rx_dropped);
    if (ls.last_rx_ms >= 0) cJSON_AddNumberToObject(ln, "last_rx_ms", (double)ls.last_rx_ms);
    else cJSON_AddNullToObject(ln, "last_rx_ms");
    if (ls.track_power >= 0) cJSON_AddBoolToObject(ln, "track_power", ls.track_power);
    else cJSON_AddNullToObject(ln, "track_power");

    cJSON_AddNumberToObject(root, "websocket_clients", http_server_ws_client_count());
    return send_json(req, root);
}

static esp_err_t wifi_config_get(httpd_req_t *req) {
    wifi_status_t ws;
    wifi_get_status(&ws);
    cJSON *root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "ssid", ws.sta_ssid);
    cJSON_AddStringToObject(root, "hostname", ws.hostname);
    return send_json(req, root);
}

static esp_err_t wifi_config_put(httpd_req_t *req) {
    cJSON *body = read_json_body(req);
    if (!body) return send_error(req, "400 Bad Request", "Expected a JSON body");

    const cJSON *ssid = cJSON_GetObjectItem(body, "ssid");
    const cJSON *pass = cJSON_GetObjectItem(body, "password");
    const cJSON *host = cJSON_GetObjectItem(body, "hostname");

    esp_err_t err = ESP_ERR_INVALID_ARG;
    if (cJSON_IsString(ssid) && ssid->valuestring[0] != '\0') {
        err = wifi_save_config(ssid->valuestring,
                               cJSON_IsString(pass) ? pass->valuestring : NULL,
                               cJSON_IsString(host) ? host->valuestring : NULL);
    }
    cJSON_Delete(body);

    if (err == ESP_ERR_INVALID_ARG) {
        return send_error(req, "400 Bad Request",
                          "ssid is required; hostname may use a-z, 0-9 and '-' only");
    }
    if (err != ESP_OK) return send_error(req, "500 Internal Server Error", esp_err_to_name(err));

    cJSON *root = cJSON_CreateObject();
    cJSON_AddBoolToObject(root, "saved", true);
    cJSON_AddBoolToObject(root, "restarting", true);
    return send_json(req, root);
}

/* ---------- WebSocket /api/events ---------- */

typedef struct {
    size_t len;
    char data[];
} ws_payload_t;

static void ws_broadcast_work(void *arg) {
    ws_payload_t *p = arg;

    size_t count = CONFIG_LWIP_MAX_SOCKETS;
    int fds[CONFIG_LWIP_MAX_SOCKETS];
    if (httpd_get_client_list(s_server, &count, fds) == ESP_OK) {
        httpd_ws_frame_t frame = {
            .type = HTTPD_WS_TYPE_TEXT,
            .payload = (uint8_t *)p->data,
            .len = p->len,
            .final = true,
        };
        for (size_t i = 0; i < count; i++) {
            if (httpd_ws_get_fd_info(s_server, fds[i]) == HTTPD_WS_CLIENT_WEBSOCKET) {
                httpd_ws_send_frame_async(s_server, fds[i], &frame);
            }
        }
    }
    free(p);
}

void http_server_ws_broadcast(const char *payload, size_t len) {
    if (!s_server || http_server_ws_client_count() == 0) return;

    ws_payload_t *p = malloc(sizeof(ws_payload_t) + len);
    if (!p) return;
    p->len = len;
    memcpy(p->data, payload, len);
    if (httpd_queue_work(s_server, ws_broadcast_work, p) != ESP_OK) free(p);
}

int http_server_ws_client_count(void) {
    if (!s_server) return 0;
    size_t count = CONFIG_LWIP_MAX_SOCKETS;
    int fds[CONFIG_LWIP_MAX_SOCKETS];
    if (httpd_get_client_list(s_server, &count, fds) != ESP_OK) return 0;

    int n = 0;
    for (size_t i = 0; i < count; i++) {
        if (httpd_ws_get_fd_info(s_server, fds[i]) == HTTPD_WS_CLIENT_WEBSOCKET) n++;
    }
    return n;
}

static esp_err_t events_ws(httpd_req_t *req) {
    if (req->method == HTTP_GET) {
        ESP_LOGI(TAG, "WebSocket client connected (fd %d)", httpd_req_to_sockfd(req));
        return ESP_OK;
    }

    /* Incoming frames are ignored for now (commands arrive in a later milestone),
     * but they must still be read off the socket. */
    httpd_ws_frame_t frame = { 0 };
    esp_err_t err = httpd_ws_recv_frame(req, &frame, 0);
    if (err != ESP_OK || frame.len == 0) return err;
    if (frame.len > MAX_BODY_LEN) return ESP_ERR_INVALID_SIZE;

    uint8_t buf[MAX_BODY_LEN];
    frame.payload = buf;
    return httpd_ws_recv_frame(req, &frame, frame.len);
}

/* ---------- startup ---------- */

esp_err_t http_server_start(void) {
    httpd_config_t config = HTTPD_DEFAULT_CONFIG();
    config.uri_match_fn = httpd_uri_match_wildcard;
    config.max_uri_handlers = 16;
    config.lru_purge_enable = true;
    config.stack_size = 8192;

    esp_err_t err = httpd_start(&s_server, &config);
    if (err != ESP_OK) {
        ESP_LOGE(TAG, "Failed to start HTTP server: %s", esp_err_to_name(err));
        return err;
    }

    const httpd_uri_t routes[] = {
        { .uri = "/api/events", .method = HTTP_GET, .handler = events_ws, .is_websocket = true },
        { .uri = "/api/status", .method = HTTP_GET, .handler = status_get },
        { .uri = "/api/config/wifi", .method = HTTP_GET, .handler = wifi_config_get },
        { .uri = "/api/config/wifi", .method = HTTP_PUT, .handler = wifi_config_put },
        { .uri = "/api/*", .method = HTTP_OPTIONS, .handler = options_any },
        { .uri = "/", .method = HTTP_GET, .handler = index_get },
    };
    for (size_t i = 0; i < sizeof(routes) / sizeof(routes[0]); i++) {
        ESP_ERROR_CHECK(httpd_register_uri_handler(s_server, &routes[i]));
    }

    ESP_LOGI(TAG, "HTTP server listening on port %d", config.server_port);
    return ESP_OK;
}
