#include <stdlib.h>
#include <string.h>

#include "cJSON.h"
#include "esp_app_desc.h"
#include "esp_heap_caps.h"
#include "esp_http_server.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "esp_system.h"
#include "esp_timer.h"

#include "http_server.h"
#include "layout_state.h"
#include "loconet_bridge.h"
#include "system_api.h"
#include "web_server.h"
#include "throttles.h"
#include "wifi.h"

static const char *TAG = "http";

#define MAX_BODY_LEN 512

extern const char openapi_json_start[] asm("_binary_openapi_json_start");
extern const char openapi_json_end[] asm("_binary_openapi_json_end");
extern const char docs_html_start[] asm("_binary_docs_html_start");
extern const char docs_html_end[] asm("_binary_docs_html_end");

static httpd_handle_t s_server;

/* ---------- helpers ---------- */

/* Runs the real handler (in user_ctx), then closes the connection. */
static esp_err_t closing_handler(httpd_req_t *req) {
    esp_err_t (*handler)(httpd_req_t *) = req->user_ctx;
    httpd_resp_set_hdr(req, "Connection", "close");
    esp_err_t err = handler(req);
    httpd_sess_trigger_close(req->handle, httpd_req_to_sockfd(req));
    return err;
}

esp_err_t http_server_register_route(httpd_handle_t server, const httpd_uri_t *route) {
    if (route->is_websocket) return httpd_register_uri_handler(server, route);
    httpd_uri_t wrapped = *route;
    wrapped.user_ctx = (void *)route->handler;
    wrapped.handler = closing_handler;
    return httpd_register_uri_handler(server, &wrapped);
}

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
    system_add_status(sys);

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
    cJSON_AddNumberToObject(ln, "rx_bad_checksum", ls.rx_bad_checksum);
    cJSON_AddNumberToObject(ln, "tx_packets", ls.tx_packets);
    cJSON_AddNumberToObject(ln, "tx_failed", ls.tx_failed);
    cJSON_AddNumberToObject(ln, "collisions", ls.collisions);
    cJSON_AddNumberToObject(ln, "throttle_id", throttles_id());
    if (ls.last_rx_ms >= 0) cJSON_AddNumberToObject(ln, "last_rx_ms", (double)ls.last_rx_ms);
    else cJSON_AddNullToObject(ln, "last_rx_ms");
    cJSON_AddStringToObject(ln, "track_power", layout_power_name(layout_state_power()));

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

/* ---------- layout state (read-only) ---------- */

static esp_err_t send_failed(httpd_req_t *req, LocoNetSendStatus st);

/* Parse the number after `prefix` in the request URI (query string ignored).
 * Returns -1 if missing or malformed. */
static int path_number(httpd_req_t *req, const char *prefix) {
    const char *p = req->uri + strlen(prefix);
    if (*p < '0' || *p > '9') return -1;
    long v = 0;
    while (*p >= '0' && *p <= '9') {
        v = v * 10 + (*p++ - '0');
        if (v > 100000) return -1;
    }
    return (*p == '\0' || *p == '?') ? (int)v : -1;
}

static esp_err_t send_found(httpd_req_t *req, cJSON *obj, const char *what) {
    if (!obj) return send_error(req, "404 Not Found", what);
    return send_json(req, obj);
}

static esp_err_t power_get(httpd_req_t *req) {
    return send_json(req, layout_state_power_json());
}

static esp_err_t slots_get(httpd_req_t *req) {
    layout_slot_filter_t filter = LAYOUT_SLOT_FILTER_ALL;
    char query[64], value[16];
    if (httpd_req_get_url_query_str(req, query, sizeof(query)) == ESP_OK &&
        httpd_query_key_value(query, "state", value, sizeof(value)) == ESP_OK) {
        if (strcmp(value, "active") == 0) filter = LAYOUT_SLOT_FILTER_ACTIVE;
        else if (strcmp(value, "all") != 0) return send_error(req, "400 Bad Request", "state must be 'all' or 'active'");
    }
    return send_json(req, layout_state_slots_json(filter));
}

/* Ask the command station for every loco slot's data (read-only queries); replies fill
 * the layout state and arrive as slot events. */
static esp_err_t slots_refresh_post(httpd_req_t *req) {
    int sent = 0;
    LocoNetSendStatus st = LOCONET_SEND_OK;
    for (int slot = 1; slot <= LOCONET_SLOT_MAX; slot++) {
        const LocoNetMessageRequestSlotData rq = { .slot = slot };
        LocoNetMessageRaw raw = loconet_message_request_slot_data_serialize(&rq);
        st = loconet_bridge_send(&raw);
        if (st != LOCONET_SEND_OK) break;
        sent++;
        vTaskDelay(pdMS_TO_TICKS(5));   /* leave room on the bus for the replies */
    }
    if (st != LOCONET_SEND_OK && sent == 0) return send_failed(req, st);

    cJSON *root = cJSON_CreateObject();
    cJSON_AddNumberToObject(root, "requested", sent);
    return send_json(req, root);
}

static esp_err_t slot_get(httpd_req_t *req) {
    int n = path_number(req, "/api/slots/");
    if (n < 0) return send_error(req, "400 Bad Request", "Slot must be a number");
    return send_found(req, layout_state_slot_json(n), "Slot not seen on the bus yet");
}

static esp_err_t switches_get(httpd_req_t *req) {
    return send_json(req, layout_state_switches_json());
}

static esp_err_t switch_get(httpd_req_t *req) {
    int n = path_number(req, "/api/switches/");
    if (n < 0) return send_error(req, "400 Bad Request", "Switch address must be a number");
    return send_found(req, layout_state_switch_json(n), "Switch not seen on the bus yet");
}

static esp_err_t sensors_get(httpd_req_t *req) {
    return send_json(req, layout_state_sensors_json());
}

static esp_err_t sensor_get(httpd_req_t *req) {
    int n = path_number(req, "/api/sensors/");
    if (n < 0) return send_error(req, "400 Bad Request", "Sensor address must be a number");
    return send_found(req, layout_state_sensor_json(n), "Sensor not seen on the bus yet");
}

/* ---------- control: power, switches ---------- */

static esp_err_t send_failed(httpd_req_t *req, LocoNetSendStatus st) {
    char msg[64];
    snprintf(msg, sizeof(msg), "LocoNet send failed: %s", loconet_send_status_to_string(st));
    return send_error(req, "502 Bad Gateway", msg);
}

static esp_err_t power_put(httpd_req_t *req) {
    cJSON *body = read_json_body(req);
    const cJSON *state = body ? cJSON_GetObjectItem(body, "state") : NULL;
    LocoNetOPCode op = 0;
    const char *name = NULL;
    if (cJSON_IsString(state)) {
        if (strcmp(state->valuestring, "on") == 0) { op = LOCONET_OPC_GPON; name = "on"; }
        else if (strcmp(state->valuestring, "off") == 0) { op = LOCONET_OPC_GPOFF; name = "off"; }
        else if (strcmp(state->valuestring, "estop") == 0) { op = LOCONET_OPC_IDLE; name = "estop"; }
    }
    cJSON_Delete(body);
    if (!name) return send_error(req, "400 Bad Request", "state must be 'on', 'off' or 'estop'");

    LocoNetMessageRaw raw = loconet_message_opcode_only_serialize(op);
    LocoNetSendStatus st = loconet_bridge_send(&raw);
    if (st != LOCONET_SEND_OK) return send_failed(req, st);

    cJSON *root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "state", name);
    return send_json(req, root);
}

#define SWITCH_PULSE_MS 200

static esp_err_t switch_post(httpd_req_t *req) {
    int address = path_number(req, "/api/switches/");
    if (address < 1 || address > 2048) return send_error(req, "400 Bad Request", "Switch address must be 1..2048");

    cJSON *body = read_json_body(req);
    const cJSON *pos = body ? cJSON_GetObjectItem(body, "position") : NULL;
    int closed = -1;
    if (cJSON_IsString(pos)) {
        if (strcmp(pos->valuestring, "closed") == 0) closed = 1;
        else if (strcmp(pos->valuestring, "thrown") == 0) closed = 0;
    }
    cJSON_Delete(body);
    if (closed < 0) return send_error(req, "400 Bad Request", "position must be 'closed' or 'thrown'");

    /* Output on, then off after a pulse, as hand throttles and JMRI do. */
    LocoNetMessageSwitchRequest m = {
        .address = address,
        .direction = closed ? LOCONET_SWITCH_DIRECTION_CLOSED : LOCONET_SWITCH_DIRECTION_THROWN,
        .output = LOCONET_SWITCH_OUTPUT_ON,
    };
    LocoNetMessageRaw raw = loconet_message_switch_request_serialize(&m);
    LocoNetSendStatus st = loconet_bridge_send(&raw);
    if (st != LOCONET_SEND_OK) return send_failed(req, st);

    vTaskDelay(pdMS_TO_TICKS(SWITCH_PULSE_MS));
    m.output = LOCONET_SWITCH_OUTPUT_OFF;
    raw = loconet_message_switch_request_serialize(&m);
    st = loconet_bridge_send(&raw);
    if (st != LOCONET_SEND_OK) return send_failed(req, st);

    cJSON *root = cJSON_CreateObject();
    cJSON_AddNumberToObject(root, "address", address);
    cJSON_AddStringToObject(root, "position", closed ? "closed" : "thrown");
    return send_json(req, root);
}

/* ---------- control: throttles ---------- */

static esp_err_t throttle_error(httpd_req_t *req, const char *status, const char *message, cJSON *throttle) {
    cJSON *root = cJSON_CreateObject();
    cJSON_AddStringToObject(root, "error", message);
    if (throttle) cJSON_AddItemToObject(root, "throttle", throttle);
    httpd_resp_set_status(req, status);
    return send_json(req, root);
}

static esp_err_t throttles_get(httpd_req_t *req) {
    return send_json(req, throttles_list_json());
}

static esp_err_t throttles_post(httpd_req_t *req) {
    cJSON *body = read_json_body(req);
    const cJSON *addr = body ? cJSON_GetObjectItem(body, "address") : NULL;
    const cJSON *steal = body ? cJSON_GetObjectItem(body, "steal") : NULL;
    const int address = cJSON_IsNumber(addr) ? addr->valueint : -1;
    const bool do_steal = cJSON_IsTrue(steal);
    cJSON_Delete(body);
    if (address < 1 || address > THROTTLES_ADDRESS_MAX) {
        return send_error(req, "400 Bad Request", "address must be 1..9999");
    }

    cJSON *t = NULL;
    LocoNetThrottleState state;
    LocoNetThrottleError error;
    throttles_result_t r = throttles_acquire(address, do_steal, &t, &state, &error);

    if (r == THROTTLES_FULL) return throttle_error(req, "503 Service Unavailable", "All throttles are in use; release one first", NULL);
    if (r != THROTTLES_OK) return throttle_error(req, "500 Internal Server Error", "Acquire failed", t);
    if (state == LOCONET_THROTTLE_IN_USE) return send_json(req, t);

    switch (error) {
    case LOCONET_THROTTLE_ERROR_IN_USE:
        return throttle_error(req, "409 Conflict", "Loco is in use by another throttle; retry with \"steal\": true to take it", t);
    case LOCONET_THROTTLE_ERROR_REFUSED:
        return throttle_error(req, "409 Conflict", "Command station refused the slot", t);
    case LOCONET_THROTTLE_ERROR_NO_FREE_SLOT:
        return throttle_error(req, "503 Service Unavailable", "Command station has no free slot", t);
    case LOCONET_THROTTLE_ERROR_SEND:
        return throttle_error(req, "502 Bad Gateway", "LocoNet send failed", t);
    default:
        return throttle_error(req, "504 Gateway Timeout", "No answer from the command station", t);
    }
}

static esp_err_t throttle_get(httpd_req_t *req) {
    int address = path_number(req, "/api/throttles/");
    if (address < 1) return send_error(req, "400 Bad Request", "Address must be a number");
    return send_found(req, throttles_get_json(address), "No throttle for that address");
}

/* functions: [true, false, ...] (index = function number) or {"0": true, "12": false} */
static bool parse_functions(const cJSON *fns, throttle_update_t *u) {
    if (cJSON_IsArray(fns)) {
        int f = 0;
        const cJSON *item;
        cJSON_ArrayForEach(item, fns) {
            if (f > LOCONET_THROTTLE_MAX_FUNCTION || !cJSON_IsBool(item)) return false;
            u->functions_mask |= 1UL << f;
            if (cJSON_IsTrue(item)) u->functions_on |= 1UL << f;
            f++;
        }
        return true;
    }
    if (cJSON_IsObject(fns)) {
        const cJSON *item;
        cJSON_ArrayForEach(item, fns) {
            char *end;
            long f = strtol(item->string, &end, 10);
            if (*end || f < 0 || f > LOCONET_THROTTLE_MAX_FUNCTION || !cJSON_IsBool(item)) return false;
            u->functions_mask |= 1UL << f;
            if (cJSON_IsTrue(item)) u->functions_on |= 1UL << f;
        }
        return true;
    }
    return false;
}

static esp_err_t throttle_patch(httpd_req_t *req) {
    int address = path_number(req, "/api/throttles/");
    if (address < 1) return send_error(req, "400 Bad Request", "Address must be a number");

    cJSON *body = read_json_body(req);
    if (!body) return send_error(req, "400 Bad Request", "Expected a JSON body");

    throttle_update_t u = { 0 };
    const char *bad = NULL;
    const cJSON *speed = cJSON_GetObjectItem(body, "speed");
    const cJSON *dir = cJSON_GetObjectItem(body, "direction");
    const cJSON *estop = cJSON_GetObjectItem(body, "emergency_stop");
    const cJSON *fns = cJSON_GetObjectItem(body, "functions");

    if (speed) {
        if (!cJSON_IsNumber(speed) || speed->valueint < 0 || speed->valueint > THROTTLES_SPEED_MAX) bad = "speed must be 0..126";
        else { u.has_speed = true; u.speed = speed->valueint; }
    }
    if (dir) {
        if (cJSON_IsString(dir) && strcmp(dir->valuestring, "forward") == 0) { u.has_direction = true; u.reverse = false; }
        else if (cJSON_IsString(dir) && strcmp(dir->valuestring, "reverse") == 0) { u.has_direction = true; u.reverse = true; }
        else bad = "direction must be 'forward' or 'reverse'";
    }
    if (estop) u.emergency_stop = cJSON_IsTrue(estop);
    if (fns && !parse_functions(fns, &u)) bad = "functions must be an array of booleans or an object of \"0\".. \"28\" to booleans";
    cJSON_Delete(body);
    if (bad) return send_error(req, "400 Bad Request", bad);

    cJSON *t = NULL;
    switch (throttles_update(address, &u, &t)) {
    case THROTTLES_OK: return send_json(req, t);
    case THROTTLES_NOT_FOUND: return send_error(req, "404 Not Found", "No throttle for that address; POST /api/throttles first");
    case THROTTLES_NOT_IN_USE: return throttle_error(req, "409 Conflict", "Throttle is not controlling the loco (lost or failed); acquire it again", t);
    case THROTTLES_INVALID: return send_error(req, "400 Bad Request", "Invalid update");
    default: return throttle_error(req, "502 Bad Gateway", "LocoNet send failed", t);
    }
}

static esp_err_t throttle_delete(httpd_req_t *req) {
    int address = path_number(req, "/api/throttles/");
    if (address < 1) return send_error(req, "400 Bad Request", "Address must be a number");

    switch (throttles_release(address)) {
    case THROTTLES_NOT_FOUND:
        return send_error(req, "404 Not Found", "No throttle for that address");
    case THROTTLES_SEND_FAILED:
        return send_error(req, "502 Bad Gateway", "Released locally, but the LocoNet release message failed");
    default:
        set_cors(req);
        httpd_resp_set_status(req, "204 No Content");
        return httpd_resp_send(req, NULL, 0);
    }
}

/* ---------- API description ---------- */

static esp_err_t openapi_get(httpd_req_t *req) {
    set_cors(req);
    httpd_resp_set_type(req, "application/json");
    return httpd_resp_send(req, openapi_json_start, openapi_json_end - openapi_json_start - 1);
}

static esp_err_t docs_get(httpd_req_t *req) {
    httpd_resp_set_type(req, "text/html; charset=utf-8");
    return httpd_resp_send(req, docs_html_start, docs_html_end - docs_html_start - 1);
}

static esp_err_t api_not_found(httpd_req_t *req) {
    httpd_resp_set_hdr(req, "Connection", "close");
    esp_err_t err = send_error(req, "404 Not Found", "No such endpoint");
    httpd_sess_trigger_close(req->handle, httpd_req_to_sockfd(req));
    return err;
}

static esp_err_t not_found(httpd_req_t *req, httpd_err_code_t err) {
    if (strncmp(req->uri, "/api/", 5) == 0) return api_not_found(req);
    return httpd_resp_send_err(req, HTTPD_404_NOT_FOUND, "Not found");
}

static esp_err_t method_not_allowed(httpd_req_t *req, httpd_err_code_t err) {
    httpd_resp_set_hdr(req, "Connection", "close");
    httpd_sess_trigger_close(req->handle, httpd_req_to_sockfd(req));
    if (strncmp(req->uri, "/api/", 5) == 0) return send_error(req, "405 Method Not Allowed", "Method not allowed");
    return httpd_resp_send_err(req, HTTPD_405_METHOD_NOT_ALLOWED, "Method not allowed");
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
                /* Count the push as activity, so eviction picks idle HTTP keep-alive
                 * connections rather than a live event stream. */
                httpd_sess_update_lru_counter(s_server, fds[i]);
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
    config.max_uri_handlers = 40;
    config.lru_purge_enable = true;
    /* Stay well below lwIP's socket count (the server's listen/control sockets and mDNS
     * use some): when sessions run out, httpd evicts the least recently used one, which
     * only works while lwIP can still accept the new connection. */
    config.max_open_sockets = CONFIG_LWIP_MAX_SOCKETS - 7;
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
        { .uri = "/api/power", .method = HTTP_GET, .handler = power_get },
        { .uri = "/api/power", .method = HTTP_PUT, .handler = power_put },
        { .uri = "/api/throttles", .method = HTTP_GET, .handler = throttles_get },
        { .uri = "/api/throttles", .method = HTTP_POST, .handler = throttles_post },
        { .uri = "/api/throttles/*", .method = HTTP_GET, .handler = throttle_get },
        { .uri = "/api/throttles/*", .method = HTTP_PATCH, .handler = throttle_patch },
        { .uri = "/api/throttles/*", .method = HTTP_DELETE, .handler = throttle_delete },
        { .uri = "/api/slots", .method = HTTP_GET, .handler = slots_get },
        { .uri = "/api/slots/refresh", .method = HTTP_POST, .handler = slots_refresh_post },
        { .uri = "/api/slots/*", .method = HTTP_GET, .handler = slot_get },
        { .uri = "/api/switches", .method = HTTP_GET, .handler = switches_get },
        { .uri = "/api/switches/*", .method = HTTP_GET, .handler = switch_get },
        { .uri = "/api/switches/*", .method = HTTP_POST, .handler = switch_post },
        { .uri = "/api/sensors", .method = HTTP_GET, .handler = sensors_get },
        { .uri = "/api/sensors/*", .method = HTTP_GET, .handler = sensor_get },
        { .uri = "/api/*", .method = HTTP_OPTIONS, .handler = options_any },
        { .uri = "/openapi.json", .method = HTTP_GET, .handler = openapi_get },
        { .uri = "/docs", .method = HTTP_GET, .handler = docs_get },
        /* last: unknown GET /api/... paths get a JSON 404 (the OPTIONS wildcard
         * above would otherwise turn them into a 405) */
        { .uri = "/api/*", .method = HTTP_GET, .handler = api_not_found },
    };
    // System routes first: the GET /api/... catch-all at the end of routes must come last.
    ESP_ERROR_CHECK(system_api_register(s_server));
    for (size_t i = 0; i < sizeof(routes) / sizeof(routes[0]); i++) {
        ESP_ERROR_CHECK(http_server_register_route(s_server, &routes[i]));
    }

    // The web UI (GET /...) must be the last route registered.
    ESP_ERROR_CHECK(web_server_register(s_server));

    httpd_register_err_handler(s_server, HTTPD_404_NOT_FOUND, not_found);
    httpd_register_err_handler(s_server, HTTPD_405_METHOD_NOT_ALLOWED, method_not_allowed);

    ESP_LOGI(TAG, "HTTP server listening on port %d", config.server_port);
    return ESP_OK;
}
