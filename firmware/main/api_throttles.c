/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_found.h"
#include "api_map_throttle.h"
#include "api_reply.h"
#include "api_routes.h"
#include "control.h"
#include "gateway.h"

esp_err_t api_list_throttles(httpd_req_t *const req) {
    ApiMapThrottleCursor cursor;
    const ApiThrottleList throttles = api_map_throttles(&cursor, &gateway_state()->throttles, &gateway_read_lock);
    return api_list_throttles_ok(req, &throttles);
}

esp_err_t api_acquire_throttle(httpd_req_t *const req, const ApiAcquireThrottleBody *const body) {
    Throttle throttle;
    const ControlResult result = control_acquire_throttle(body->address, body->has_steal && body->steal, &throttle);
    if (result != CONTROL_OK && result != CONTROL_UNCHANGED) return api_reply_control_error(req, result);
    ApiThrottle reply;
    api_map_throttle(&throttle, &reply);
    return result == CONTROL_OK ? api_acquire_throttle_accepted(req, &reply) : api_acquire_throttle_ok(req, &reply);
}

static bool api_throttle_found(GatewayState *const state, const uint16_t address, void *const out) {
    const Throttle *const throttle = throttle_find(&state->throttles, address);
    if (throttle) api_map_throttle(throttle, out);
    return throttle != NULL;
}

esp_err_t api_get_throttle(httpd_req_t *const req, const uint16_t address) {
    ApiThrottle reply;
    if (!api_found(api_throttle_found, address, &reply)) {
        return api_reply_error(req, API_ERROR_CODE_NOT_FOUND, "The gateway holds no throttle for this loco");
    }
    return api_get_throttle_ok(req, &reply);
}

esp_err_t api_drive_throttle(httpd_req_t *const req, const uint16_t address, const ApiDriveThrottleBody *const body) {
    const ThrottleDrive drive = api_map_throttle_drive(body);
    Throttle throttle;
    const ControlResult result = control_drive_throttle(address, &drive, &throttle);
    if (result == CONTROL_BAD_REQUEST) {
        return api_reply_error(req, API_ERROR_CODE_BAD_REQUEST, "F9 to F28 need a DCC address; loco 0 has none");
    }
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    ApiThrottle reply;
    api_map_throttle(&throttle, &reply);
    return api_drive_throttle_accepted(req, &reply);
}

esp_err_t api_release_throttle(httpd_req_t *const req, const uint16_t address) {
    const ControlResult result = control_release_throttle(address);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    return api_release_throttle_no_content(req);
}
