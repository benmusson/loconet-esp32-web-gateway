/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_reply.h"
#include "api_routes.h"
#include "control.h"
#include "gateway.h"
#include "json_request.h"
#include "json_throttle.h"
#include "web_server.h"

static bool api_loco_address(const httpd_req_t *const req, uint16_t *const out) {
    long address;
    if (!api_path_integer(req, 0, THROTTLE_ADDRESS_MAX, &address)) {
        return false;
    }
    *out = (uint16_t)address;
    return true;
}

esp_err_t api_list_throttles(httpd_req_t *const req) {
    const GatewayState *const state = gateway_lock();
    cJSON *const body = json_throttles(&state->throttles);
    gateway_unlock();
    return web_server_send_json(req, API_OK, body);
}

esp_err_t api_acquire_throttle(httpd_req_t *const req) {
    cJSON *const request = web_server_read_json(req, API_BODY_MAX_SIZE);
    uint16_t address;
    bool steal;
    const bool parsed = json_parse_acquire(request, &address, &steal);
    cJSON_Delete(request);
    if (!parsed) {
        return api_reply_bad_request(req, "address must be 0 to 9999, and steal true or false");
    }
    Throttle throttle;
    const ControlResult result = control_acquire_throttle(address, steal, &throttle);
    if (result != CONTROL_OK && result != CONTROL_UNCHANGED) {
        return api_reply_control_error(req, result);
    }
    return web_server_send_json(req, result == CONTROL_OK ? API_ACCEPTED : API_OK, json_throttle(&throttle));
}

esp_err_t api_get_throttle(httpd_req_t *const req) {
    uint16_t address;
    if (!api_loco_address(req, &address)) {
        return api_reply_bad_request(req, "address must be 0 to 9999");
    }
    GatewayState *const state = gateway_lock();
    const Throttle *const throttle = throttle_find(&state->throttles, address);
    cJSON *const body = throttle ? json_throttle(throttle) : NULL;
    gateway_unlock();
    if (!body) {
        return api_reply_not_found(req, "The gateway holds no throttle for this loco");
    }
    return web_server_send_json(req, API_OK, body);
}

esp_err_t api_drive_throttle(httpd_req_t *const req) {
    uint16_t address;
    if (!api_loco_address(req, &address)) {
        return api_reply_bad_request(req, "address must be 0 to 9999");
    }
    cJSON *const request = web_server_read_json(req, API_BODY_MAX_SIZE);
    ThrottleDrive drive;
    const bool parsed = json_parse_drive(request, &drive);
    cJSON_Delete(request);
    if (!parsed) {
        return api_reply_bad_request(req, "Expected speed 0 to 126, direction, emergency_stop or functions");
    }
    Throttle throttle;
    const ControlResult result = control_drive_throttle(address, &drive, &throttle);
    if (result == CONTROL_BAD_REQUEST) {
        return api_reply_bad_request(req, "F9 to F28 need a DCC address; loco 0 has none");
    }
    if (result != CONTROL_OK) {
        return api_reply_control_error(req, result);
    }
    return web_server_send_json(req, API_ACCEPTED, json_throttle(&throttle));
}

esp_err_t api_release_throttle(httpd_req_t *const req) {
    uint16_t address;
    if (!api_loco_address(req, &address)) {
        return api_reply_bad_request(req, "address must be 0 to 9999");
    }
    const ControlResult result = control_release_throttle(address);
    if (result != CONTROL_OK) {
        return api_reply_control_error(req, result);
    }
    return web_server_send_no_content(req);
}
