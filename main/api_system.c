/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>

#include "api_reply.h"
#include "api_routes.h"
#include "crash_dump.h"
#include "device.h"
#include "log_ring.h"
#include "ota_update.h"
#include "web_server.h"
#include "wifi_manager.h"

#define API_RESTART_DELAY_MS 1000

esp_err_t api_get_network(httpd_req_t *const req) {
    WifiManagerStatus status;
    wifi_manager_status(&status);
    cJSON *const body = cJSON_CreateObject();
    cJSON_AddStringToObject(body, "ssid", status.station_ssid);
    cJSON_AddStringToObject(body, "hostname", status.hostname);
    return web_server_send_json(req, API_OK, body);
}

static const char *api_optional_text(const cJSON *const body, const char *const name, bool *const valid) {
    const cJSON *const item = cJSON_GetObjectItemCaseSensitive(body, name);
    if (!item) {
        return NULL;
    }
    if (!cJSON_IsString(item)) {
        *valid = false;
    }
    return cJSON_IsString(item) ? item->valuestring : NULL;
}

esp_err_t api_set_network(httpd_req_t *const req) {
    cJSON *const body = web_server_read_json(req, API_BODY_MAX_SIZE);
    bool valid = cJSON_IsObject(body);
    const char *const ssid = api_optional_text(body, "ssid", &valid);
    const char *const password = api_optional_text(body, "password", &valid);
    const char *const hostname = api_optional_text(body, "hostname", &valid);
    const esp_err_t saved = valid && ssid ? wifi_manager_save(ssid, password, hostname) : ESP_ERR_INVALID_ARG;
    cJSON_Delete(body);
    if (saved == ESP_ERR_INVALID_ARG) {
        return api_reply_bad_request(req, "ssid is 1 to 32 characters, password up to 64, hostname a-z, 0-9 and -");
    }
    if (saved != ESP_OK) {
        return web_server_send_error(req, "500 Internal Server Error", "internal", esp_err_to_name(saved));
    }
    httpd_resp_set_status(req, API_ACCEPTED);
    return httpd_resp_send(req, NULL, 0);
}

esp_err_t api_install_firmware(httpd_req_t *const req) {
    OtaUpdateWritten written;
    const OtaUpdateResult result = ota_update_receive(req, &written);
    if (result != OTA_UPDATE_OK) {
        return api_reply_bad_request(req, ota_update_result_message(result));
    }
    device_restart_after(API_RESTART_DELAY_MS);
    cJSON *const body = cJSON_CreateObject();
    cJSON_AddNumberToObject(body, "bytes", (double)written.bytes);
    cJSON_AddStringToObject(body, "partition", written.partition);
    return web_server_send_json(req, API_ACCEPTED, body);
}

esp_err_t api_restart(httpd_req_t *const req) {
    device_restart_after(API_RESTART_DELAY_MS);
    httpd_resp_set_status(req, API_ACCEPTED);
    return httpd_resp_send(req, NULL, 0);
}

esp_err_t api_get_log(httpd_req_t *const req) {
    char *const text = malloc(LOG_RING_SIZE);
    if (!text) {
        return web_server_send_error(req, "500 Internal Server Error", "internal", "Out of memory");
    }
    const size_t size = log_ring_read(text);
    httpd_resp_set_type(req, "text/plain; charset=utf-8");
    const esp_err_t result = httpd_resp_send(req, text, (ssize_t)size);
    free(text);
    return result;
}

esp_err_t api_get_crash_dump(httpd_req_t *const req) {
    const esp_err_t result = crash_dump_send(req);
    if (result == ESP_ERR_NOT_FOUND) {
        return api_reply_not_found(req, "No crash dump is stored");
    }
    return result;
}

esp_err_t api_delete_crash_dump(httpd_req_t *const req) {
    crash_dump_erase();
    return web_server_send_no_content(req);
}
