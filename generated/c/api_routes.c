/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Generated from packages/api/src by npm run generate. Do not edit. */
/* Input sha256: d8acb607d1750248b115875ba3c5712d5dd9fb4bc854545c5fe1ddab28b33e04 */

#include "api_routes.h"

#include "web_server.h"

static const char *const api_error_statuses[] = {
    [API_ERROR_CODE_BAD_REQUEST] = "400 Bad Request",
    [API_ERROR_CODE_NOT_FOUND] = "404 Not Found",
    [API_ERROR_CODE_CONFLICT] = "409 Conflict",
    [API_ERROR_CODE_QUEUE_FULL] = "503 Service Unavailable",
    [API_ERROR_CODE_THROTTLES_FULL] = "503 Service Unavailable",
    [API_ERROR_CODE_INTERNAL] = "500 Internal Server Error",
};

esp_err_t api_reply_error(httpd_req_t *const req, const ApiErrorCode code, const char *const message) {
    const ApiErrorBody body = {.error.code = code, .error.message = message};
    return web_server_send_codec(req, api_error_statuses[code], &api_error_body_codec, &body);
}

#define API_SET_POWER_BODY_LIMIT 256
#define API_SET_SWITCH_BODY_LIMIT 256
#define API_ACQUIRE_THROTTLE_BODY_LIMIT 256
#define API_DRIVE_THROTTLE_BODY_LIMIT 764
#define API_DRIVE_TRAIN_BODY_LIMIT 720
#define API_SET_TRAIN_SETTINGS_BODY_LIMIT 12586
#define API_SWITCH_LIGHTS_BODY_LIMIT 256
#define API_SWITCH_BUILDING_BODY_LIMIT 256
#define API_SET_LIGHTS_SETTINGS_BODY_LIMIT 2206
#define API_SET_VILLAGE_BODY_LIMIT 124524
#define API_SET_NETWORK_BODY_LIMIT 1616
#define API_SET_TIME_BODY_LIMIT 256
#define API_SET_TIME_SETTINGS_BODY_LIMIT 816

static esp_err_t api_route_set_power(httpd_req_t *const req) {
    ApiError error;
    ApiSetPowerBody body;
    if (!web_server_read_codec(req, API_SET_POWER_BODY_LIMIT, &api_set_power_body_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_set_power(req, &body);
}

static esp_err_t api_route_get_slot(httpd_req_t *const req) {
    ApiError error;
    int64_t slot;
    if (!api_codec_path_integer(req->uri, "slot", 1, 127, &slot, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_get_slot(req, (uint8_t)slot);
}

static esp_err_t api_route_get_switch(httpd_req_t *const req) {
    ApiError error;
    int64_t address;
    if (!api_codec_path_integer(req->uri, "address", 1, 2048, &address, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_get_switch(req, (uint16_t)address);
}

static esp_err_t api_route_set_switch(httpd_req_t *const req) {
    ApiError error;
    int64_t address;
    if (!api_codec_path_integer(req->uri, "address", 1, 2048, &address, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    ApiSetSwitchBody body;
    if (!web_server_read_codec(req, API_SET_SWITCH_BODY_LIMIT, &api_set_switch_body_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_set_switch(req, (uint16_t)address, &body);
}

static esp_err_t api_route_acquire_throttle(httpd_req_t *const req) {
    ApiError error;
    ApiAcquireThrottleBody body;
    if (!web_server_read_codec(req, API_ACQUIRE_THROTTLE_BODY_LIMIT, &api_acquire_throttle_body_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_acquire_throttle(req, &body);
}

static esp_err_t api_route_get_throttle(httpd_req_t *const req) {
    ApiError error;
    int64_t address;
    if (!api_codec_path_integer(req->uri, "address", 0, 9999, &address, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_get_throttle(req, (uint16_t)address);
}

static esp_err_t api_route_drive_throttle(httpd_req_t *const req) {
    ApiError error;
    int64_t address;
    if (!api_codec_path_integer(req->uri, "address", 0, 9999, &address, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    ApiDriveThrottleBody body;
    if (!web_server_read_codec(req, API_DRIVE_THROTTLE_BODY_LIMIT, &api_drive_throttle_body_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_drive_throttle(req, (uint16_t)address, &body);
}

static esp_err_t api_route_release_throttle(httpd_req_t *const req) {
    ApiError error;
    int64_t address;
    if (!api_codec_path_integer(req->uri, "address", 0, 9999, &address, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_release_throttle(req, (uint16_t)address);
}

static esp_err_t api_route_drive_train(httpd_req_t *const req) {
    ApiError error;
    ApiTrainDrive body;
    if (!web_server_read_codec(req, API_DRIVE_TRAIN_BODY_LIMIT, &api_train_drive_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_drive_train(req, &body);
}

static esp_err_t api_route_set_train_settings(httpd_req_t *const req) {
    ApiError error;
    _Static_assert(sizeof(ApiTrainConfig) <= WEB_SERVER_SCRATCH_SIZE, "ApiTrainConfig must fit the scratch area");
    ApiTrainConfig *const body = web_server_scratch(sizeof(ApiTrainConfig));
    if (!body) return api_reply_error(req, API_ERROR_CODE_INTERNAL, "Out of memory");
    if (!web_server_read_codec(req, API_SET_TRAIN_SETTINGS_BODY_LIMIT, &api_train_config_codec, body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_set_train_settings(req, body);
}

static esp_err_t api_route_switch_lights(httpd_req_t *const req) {
    ApiError error;
    ApiLightsSwitch body;
    if (!web_server_read_codec(req, API_SWITCH_LIGHTS_BODY_LIMIT, &api_lights_switch_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_switch_lights(req, &body);
}

static esp_err_t api_route_switch_building(httpd_req_t *const req) {
    ApiError error;
    int64_t building;
    if (!api_codec_path_integer(req->uri, "building", 1, 65535, &building, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    ApiLightsSwitch body;
    if (!web_server_read_codec(req, API_SWITCH_BUILDING_BODY_LIMIT, &api_lights_switch_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_switch_building(req, (uint16_t)building, &body);
}

static esp_err_t api_route_find_building(httpd_req_t *const req) {
    ApiError error;
    int64_t building;
    if (!api_codec_path_integer(req->uri, "building", 1, 65535, &building, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_find_building(req, (uint16_t)building);
}

static esp_err_t api_route_start_house_party(httpd_req_t *const req) {
    ApiError error;
    int64_t building;
    if (!api_codec_path_integer(req->uri, "building", 1, 65535, &building, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_start_house_party(req, (uint16_t)building);
}

static esp_err_t api_route_set_lights_settings(httpd_req_t *const req) {
    ApiError error;
    ApiLightsConfig body;
    if (!web_server_read_codec(req, API_SET_LIGHTS_SETTINGS_BODY_LIMIT, &api_lights_config_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_set_lights_settings(req, &body);
}

static esp_err_t api_route_set_village(httpd_req_t *const req) {
    ApiError error;
    _Static_assert(sizeof(ApiVillageConfig) <= WEB_SERVER_SCRATCH_SIZE, "ApiVillageConfig must fit the scratch area");
    ApiVillageConfig *const body = web_server_scratch(sizeof(ApiVillageConfig));
    if (!body) return api_reply_error(req, API_ERROR_CODE_INTERNAL, "Out of memory");
    if (!web_server_read_codec(req, API_SET_VILLAGE_BODY_LIMIT, &api_village_config_codec, body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_set_village(req, body);
}

static esp_err_t api_route_set_network(httpd_req_t *const req) {
    ApiError error;
    ApiSetNetworkBody body;
    if (!web_server_read_codec(req, API_SET_NETWORK_BODY_LIMIT, &api_set_network_body_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_set_network(req, &body);
}

static esp_err_t api_route_set_time(httpd_req_t *const req) {
    ApiError error;
    ApiClockSet body;
    if (!web_server_read_codec(req, API_SET_TIME_BODY_LIMIT, &api_clock_set_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_set_time(req, &body);
}

static esp_err_t api_route_set_time_settings(httpd_req_t *const req) {
    ApiError error;
    ApiTimeSettings body;
    if (!web_server_read_codec(req, API_SET_TIME_SETTINGS_BODY_LIMIT, &api_time_settings_codec, &body, &error)) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, error.message);
    }
    return api_set_time_settings(req, &body);
}

esp_err_t api_get_status_ok(httpd_req_t *const req, const ApiStatus *const body) {
    return web_server_send_codec(req, "200 OK", &api_status_codec, body);
}

esp_err_t api_get_power_ok(httpd_req_t *const req, const ApiPower *const body) {
    return web_server_send_codec(req, "200 OK", &api_power_codec, body);
}

esp_err_t api_set_power_accepted(httpd_req_t *const req, const ApiPower *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_power_codec, body);
}

esp_err_t api_list_slots_ok(httpd_req_t *const req, const ApiSlotList *const body) {
    return web_server_send_with(req, "200 OK", api_slot_list_write, body);
}

esp_err_t api_scan_slots_accepted(httpd_req_t *const req, const ApiScanSlotsResponse *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_scan_slots_response_codec, body);
}

esp_err_t api_get_slot_ok(httpd_req_t *const req, const ApiSlot *const body) {
    return web_server_send_codec(req, "200 OK", &api_slot_codec, body);
}

esp_err_t api_list_switches_ok(httpd_req_t *const req, const ApiSwitchList *const body) {
    return web_server_send_with(req, "200 OK", api_switch_list_write, body);
}

esp_err_t api_get_switch_ok(httpd_req_t *const req, const ApiSwitch *const body) {
    return web_server_send_codec(req, "200 OK", &api_switch_codec, body);
}

esp_err_t api_set_switch_accepted(httpd_req_t *const req, const ApiSetSwitchResponse *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_set_switch_response_codec, body);
}

esp_err_t api_list_sensors_ok(httpd_req_t *const req, const ApiSensorList *const body) {
    return web_server_send_with(req, "200 OK", api_sensor_list_write, body);
}

esp_err_t api_list_throttles_ok(httpd_req_t *const req, const ApiThrottleList *const body) {
    return web_server_send_with(req, "200 OK", api_throttle_list_write, body);
}

esp_err_t api_acquire_throttle_ok(httpd_req_t *const req, const ApiThrottle *const body) {
    return web_server_send_codec(req, "200 OK", &api_throttle_codec, body);
}

esp_err_t api_acquire_throttle_accepted(httpd_req_t *const req, const ApiThrottle *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_throttle_codec, body);
}

esp_err_t api_get_throttle_ok(httpd_req_t *const req, const ApiThrottle *const body) {
    return web_server_send_codec(req, "200 OK", &api_throttle_codec, body);
}

esp_err_t api_drive_throttle_accepted(httpd_req_t *const req, const ApiThrottle *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_throttle_codec, body);
}

esp_err_t api_release_throttle_no_content(httpd_req_t *const req) {
    return web_server_send_no_content(req);
}

esp_err_t api_get_train_ok(httpd_req_t *const req, const ApiTrainStatus *const body) {
    return web_server_send_codec(req, "200 OK", &api_train_status_codec, body);
}

esp_err_t api_drive_train_accepted(httpd_req_t *const req, const ApiTrainStatus *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_train_status_codec, body);
}

esp_err_t api_start_train_accepted(httpd_req_t *const req, const ApiTrainStatus *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_train_status_codec, body);
}

esp_err_t api_finish_train_accepted(httpd_req_t *const req, const ApiTrainStatus *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_train_status_codec, body);
}

esp_err_t api_stop_train_accepted(httpd_req_t *const req, const ApiTrainStatus *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_train_status_codec, body);
}

esp_err_t api_get_train_learn_ok(httpd_req_t *const req, const ApiTrainLearn *const body) {
    return web_server_send_codec(req, "200 OK", &api_train_learn_codec, body);
}

esp_err_t api_learn_train_accepted(httpd_req_t *const req, const ApiTrainLearn *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_train_learn_codec, body);
}

esp_err_t api_get_train_settings_ok(httpd_req_t *const req, const ApiTrainSettings *const body) {
    return web_server_send_codec(req, "200 OK", &api_train_settings_codec, body);
}

esp_err_t api_set_train_settings_ok(httpd_req_t *const req, const ApiTrainSettings *const body) {
    return web_server_send_codec(req, "200 OK", &api_train_settings_codec, body);
}

esp_err_t api_get_lights_ok(httpd_req_t *const req, const ApiLightsStatus *const body) {
    return web_server_send_codec(req, "200 OK", &api_lights_status_codec, body);
}

esp_err_t api_switch_lights_ok(httpd_req_t *const req, const ApiLightsStatus *const body) {
    return web_server_send_codec(req, "200 OK", &api_lights_status_codec, body);
}

esp_err_t api_switch_building_ok(httpd_req_t *const req, const ApiLightsStatus *const body) {
    return web_server_send_codec(req, "200 OK", &api_lights_status_codec, body);
}

esp_err_t api_find_building_accepted(httpd_req_t *const req, const ApiLightsStatus *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_lights_status_codec, body);
}

esp_err_t api_start_house_party_accepted(httpd_req_t *const req, const ApiLightsStatus *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_lights_status_codec, body);
}

esp_err_t api_list_lights_effects_ok(httpd_req_t *const req, const ApiLightsEffectList *const body) {
    return web_server_send_with(req, "200 OK", api_lights_effect_list_write, body);
}

esp_err_t api_discover_lights_ok(httpd_req_t *const req, const ApiLightsControllerList *const body) {
    return web_server_send_with(req, "200 OK", api_lights_controller_list_write, body);
}

esp_err_t api_get_lights_settings_ok(httpd_req_t *const req, const ApiLightsSettings *const body) {
    return web_server_send_codec(req, "200 OK", &api_lights_settings_codec, body);
}

esp_err_t api_set_lights_settings_ok(httpd_req_t *const req, const ApiLightsSettings *const body) {
    return web_server_send_codec(req, "200 OK", &api_lights_settings_codec, body);
}

esp_err_t api_get_village_ok(httpd_req_t *const req, const ApiVillageSettings *const body) {
    return web_server_send_codec(req, "200 OK", &api_village_settings_codec, body);
}

esp_err_t api_set_village_ok(httpd_req_t *const req, const ApiVillageSettings *const body) {
    return web_server_send_codec(req, "200 OK", &api_village_settings_codec, body);
}

esp_err_t api_get_network_ok(httpd_req_t *const req, const ApiNetworkSettings *const body) {
    return web_server_send_codec(req, "200 OK", &api_network_settings_codec, body);
}

esp_err_t api_set_network_accepted(httpd_req_t *const req) {
    httpd_resp_set_status(req, "202 Accepted");
    return httpd_resp_send(req, NULL, 0);
}

esp_err_t api_get_time_ok(httpd_req_t *const req, const ApiGatewayClock *const body) {
    return web_server_send_codec(req, "200 OK", &api_gateway_clock_codec, body);
}

esp_err_t api_set_time_ok(httpd_req_t *const req, const ApiGatewayClock *const body) {
    return web_server_send_codec(req, "200 OK", &api_gateway_clock_codec, body);
}

esp_err_t api_set_time_settings_ok(httpd_req_t *const req, const ApiGatewayClock *const body) {
    return web_server_send_codec(req, "200 OK", &api_gateway_clock_codec, body);
}

esp_err_t api_install_firmware_accepted(httpd_req_t *const req, const ApiInstallFirmwareResponse *const body) {
    return web_server_send_codec(req, "202 Accepted", &api_install_firmware_response_codec, body);
}

esp_err_t api_restart_accepted(httpd_req_t *const req) {
    httpd_resp_set_status(req, "202 Accepted");
    return httpd_resp_send(req, NULL, 0);
}

esp_err_t api_get_performance_ok(httpd_req_t *const req, const ApiPerformance *const body) {
    return web_server_send_codec(req, "200 OK", &api_performance_codec, body);
}

esp_err_t api_delete_crash_dump_no_content(httpd_req_t *const req) {
    return web_server_send_no_content(req);
}

const httpd_uri_t api_routes[] = {
    {.uri = "/api/status", .method = HTTP_GET, .handler = api_get_status},
    {.uri = "/api/power", .method = HTTP_GET, .handler = api_get_power},
    {.uri = "/api/power", .method = HTTP_PUT, .handler = api_route_set_power},
    {.uri = "/api/slots", .method = HTTP_GET, .handler = api_list_slots},
    {.uri = "/api/slots/scan", .method = HTTP_POST, .handler = api_scan_slots},
    {.uri = "/api/switches", .method = HTTP_GET, .handler = api_list_switches},
    {.uri = "/api/sensors", .method = HTTP_GET, .handler = api_list_sensors},
    {.uri = "/api/throttles", .method = HTTP_GET, .handler = api_list_throttles},
    {.uri = "/api/throttles", .method = HTTP_POST, .handler = api_route_acquire_throttle},
    {.uri = "/api/train", .method = HTTP_GET, .handler = api_get_train},
    {.uri = "/api/train", .method = HTTP_PATCH, .handler = api_route_drive_train},
    {.uri = "/api/train/start", .method = HTTP_POST, .handler = api_start_train},
    {.uri = "/api/train/finish", .method = HTTP_POST, .handler = api_finish_train},
    {.uri = "/api/train/stop", .method = HTTP_POST, .handler = api_stop_train},
    {.uri = "/api/train/learn", .method = HTTP_GET, .handler = api_get_train_learn},
    {.uri = "/api/train/learn", .method = HTTP_POST, .handler = api_learn_train},
    {.uri = "/api/train/settings", .method = HTTP_GET, .handler = api_get_train_settings},
    {.uri = "/api/train/settings", .method = HTTP_PUT, .handler = api_route_set_train_settings},
    {.uri = "/api/lights", .method = HTTP_GET, .handler = api_get_lights},
    {.uri = "/api/lights", .method = HTTP_PUT, .handler = api_route_switch_lights},
    {.uri = "/api/lights/effects", .method = HTTP_GET, .handler = api_list_lights_effects},
    {.uri = "/api/lights/discover", .method = HTTP_GET, .handler = api_discover_lights},
    {.uri = "/api/lights/settings", .method = HTTP_GET, .handler = api_get_lights_settings},
    {.uri = "/api/lights/settings", .method = HTTP_PUT, .handler = api_route_set_lights_settings},
    {.uri = "/api/village", .method = HTTP_GET, .handler = api_get_village},
    {.uri = "/api/village", .method = HTTP_PUT, .handler = api_route_set_village},
    {.uri = "/api/events", .method = HTTP_GET, .handler = api_events, .is_websocket = true},
    {.uri = "/api/system/network", .method = HTTP_GET, .handler = api_get_network},
    {.uri = "/api/system/network", .method = HTTP_PUT, .handler = api_route_set_network},
    {.uri = "/api/system/time", .method = HTTP_GET, .handler = api_get_time},
    {.uri = "/api/system/time", .method = HTTP_POST, .handler = api_route_set_time},
    {.uri = "/api/system/time/settings", .method = HTTP_PUT, .handler = api_route_set_time_settings},
    {.uri = "/api/system/firmware", .method = HTTP_POST, .handler = api_install_firmware},
    {.uri = "/api/system/restart", .method = HTTP_POST, .handler = api_restart},
    {.uri = "/api/system/performance", .method = HTTP_GET, .handler = api_get_performance},
    {.uri = "/api/system/log", .method = HTTP_GET, .handler = api_get_log},
    {.uri = "/api/system/crash-dump", .method = HTTP_GET, .handler = api_get_crash_dump},
    {.uri = "/api/system/crash-dump", .method = HTTP_DELETE, .handler = api_delete_crash_dump},
    {.uri = "/api/slots/*", .method = HTTP_GET, .handler = api_route_get_slot},
    {.uri = "/api/switches/*", .method = HTTP_GET, .handler = api_route_get_switch},
    {.uri = "/api/switches/*", .method = HTTP_PUT, .handler = api_route_set_switch},
    {.uri = "/api/throttles/*", .method = HTTP_GET, .handler = api_route_get_throttle},
    {.uri = "/api/throttles/*", .method = HTTP_PATCH, .handler = api_route_drive_throttle},
    {.uri = "/api/throttles/*", .method = HTTP_DELETE, .handler = api_route_release_throttle},
    {.uri = "/api/lights/buildings/*", .method = HTTP_PUT, .handler = api_route_switch_building},
    {.uri = "/api/lights/find/*", .method = HTTP_POST, .handler = api_route_find_building},
    {.uri = "/api/lights/party/*", .method = HTTP_POST, .handler = api_route_start_house_party},
};

const size_t api_routes_count = sizeof(api_routes) / sizeof(api_routes[0]);

_Static_assert(sizeof(api_routes) / sizeof(api_routes[0]) == API_ROUTE_COUNT, "API_ROUTE_COUNT is stale");
