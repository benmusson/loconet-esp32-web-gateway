/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "api_reply.h"
#include "api_routes.h"
#include "crash_dump.h"
#include "device.h"
#include "log_ring.h"
#include "network_time.h"
#include "ota_update.h"
#include "status.h"
#include "wifi_manager.h"
#include "perf_counters.h"

#define API_RESTART_DELAY_MS 1000

esp_err_t api_get_network(httpd_req_t *const req) {
    WifiManagerStatus status;
    wifi_manager_status(&status);
    const ApiNetworkSettings reply = {.ssid = status.station_ssid, .hostname = status.hostname};
    return api_get_network_ok(req, &reply);
}

esp_err_t api_set_network(httpd_req_t *const req, const ApiSetNetworkBody *const body) {
    const char *const password = body->has_password ? body->password : NULL;
    const char *const hostname = body->has_hostname ? body->hostname : NULL;
    const esp_err_t saved = wifi_manager_save(body->ssid, password, hostname);
    if (saved == ESP_ERR_INVALID_ARG)
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, "The network settings were refused");
    if (saved != ESP_OK) return api_reply_error(req, API_ERROR_CODE_INTERNAL, esp_err_to_name(saved));
    return api_set_network_accepted(req);
}

static void api_read_clock(ApiGatewayClock *const out) {
    *out = (ApiGatewayClock){.has_time = false};
    status_read_clock(&out->has_time, out->time, &out->source);
    NetworkTimeSettings settings;
    network_time_settings(&settings);
    out->settings.network = settings.network;
    strlcpy(out->settings.server, settings.server, sizeof(out->settings.server));
}

esp_err_t api_get_time(httpd_req_t *const req) {
    ApiGatewayClock reply;
    api_read_clock(&reply);
    return api_get_time_ok(req, &reply);
}

esp_err_t api_set_time(httpd_req_t *const req, const ApiClockSet *const body) {
    const esp_err_t set = network_time_set(body->unix_ms);
    if (set != ESP_OK) return api_reply_error(req, API_ERROR_CODE_INTERNAL, esp_err_to_name(set));
    ApiGatewayClock reply;
    api_read_clock(&reply);
    return api_set_time_ok(req, &reply);
}

esp_err_t api_set_time_settings(httpd_req_t *const req, const ApiTimeSettings *const body) {
    NetworkTimeSettings settings = {.network = body->network};
    strlcpy(settings.server, body->server, sizeof(settings.server));
    const esp_err_t saved = network_time_configure(&settings);
    if (saved != ESP_OK) return api_reply_error(req, API_ERROR_CODE_INTERNAL, esp_err_to_name(saved));
    ApiGatewayClock reply;
    api_read_clock(&reply);
    return api_set_time_settings_ok(req, &reply);
}

esp_err_t api_install_firmware(httpd_req_t *const req) {
    OtaUpdateWritten written;
    const OtaUpdateResult result = ota_update_receive(req, &written);
    if (result != OTA_UPDATE_OK)
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, ota_update_result_message(result));
    device_restart_after(API_RESTART_DELAY_MS);
    const ApiInstallFirmwareResponse reply = {.bytes = (int64_t)written.bytes, .partition = written.partition};
    return api_install_firmware_accepted(req, &reply);
}

esp_err_t api_restart(httpd_req_t *const req) {
    device_restart_after(API_RESTART_DELAY_MS);
    return api_restart_accepted(req);
}

esp_err_t api_get_log(httpd_req_t *const req) {
    char *const text = perf_malloc(PERF_TAG_SYSTEM, LOG_RING_SIZE);
    if (!text) return api_reply_no_memory(req);
    const size_t size = log_ring_read(text);
    httpd_resp_set_type(req, "text/plain; charset=utf-8");
    const esp_err_t result = httpd_resp_send(req, text, (ssize_t)size);
    perf_free(text);
    return result;
}

esp_err_t api_get_crash_dump(httpd_req_t *const req) {
    const esp_err_t result = crash_dump_send(req);
    if (result == ESP_ERR_NOT_FOUND) return api_reply_error(req, API_ERROR_CODE_NOT_FOUND, "No crash dump is stored");
    return result;
}

esp_err_t api_delete_crash_dump(httpd_req_t *const req) {
    crash_dump_erase();
    return api_delete_crash_dump_no_content(req);
}
