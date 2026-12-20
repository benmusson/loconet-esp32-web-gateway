/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_reply.h"
#include "api_routes.h"
#include "gateway.h"
#include "json_layout.h"
#include "json_request.h"
#include "web_server.h"

typedef cJSON *(*ApiLayoutEncoder)(const Layout *layout);

static esp_err_t api_send_layout(httpd_req_t *const req, const ApiLayoutEncoder encode) {
    const GatewayState *const state = gateway_lock();
    cJSON *const body = encode(&state->layout);
    gateway_unlock();
    return web_server_send_json(req, API_OK, body);
}

static cJSON *api_encode_power(const Layout *const layout) {
    return json_power(&layout->power);
}

esp_err_t api_get_power(httpd_req_t *const req) {
    return api_send_layout(req, api_encode_power);
}

esp_err_t api_set_power(httpd_req_t *const req) {
    cJSON *const body = web_server_read_json(req, API_BODY_MAX_SIZE);
    LayoutPowerState state;
    const bool parsed = json_parse_power(body, &state);
    cJSON_Delete(body);
    if (!parsed) {
        return api_reply_bad_request(req, "state must be on, off or emergency_stop");
    }
    LayoutPower power;
    const ControlResult result = control_set_power(state, &power);
    if (result != CONTROL_OK) {
        return api_reply_control_error(req, result);
    }
    return web_server_send_json(req, API_ACCEPTED, json_power(&power));
}

esp_err_t api_list_slots(httpd_req_t *const req) {
    return api_send_layout(req, json_slots);
}

esp_err_t api_scan_slots(httpd_req_t *const req) {
    uint8_t count;
    const ControlResult result = control_scan_slots(&count);
    if (result != CONTROL_OK) {
        return api_reply_control_error(req, result);
    }
    cJSON *const body = cJSON_CreateObject();
    cJSON_AddNumberToObject(body, "slots", count);
    return web_server_send_json(req, API_ACCEPTED, body);
}

esp_err_t api_get_slot(httpd_req_t *const req) {
    long number;
    if (!api_path_integer(req, 1, LOCONET_SLOT_MAX, &number)) {
        return api_reply_bad_request(req, "slot must be 1 to 127");
    }
    const GatewayState *const state = gateway_lock();
    const LayoutSlot *const slot = layout_slot(&state->layout, (uint8_t)number);
    cJSON *const body = slot ? json_slot(slot) : NULL;
    gateway_unlock();
    if (!body) {
        return api_reply_not_found(req, "This slot hasn't been seen on the bus");
    }
    return web_server_send_json(req, API_OK, body);
}

esp_err_t api_list_switches(httpd_req_t *const req) {
    return api_send_layout(req, json_switches);
}

static bool api_switch_address(const httpd_req_t *const req, uint16_t *const out) {
    long address;
    if (!api_path_integer(req, LOCONET_ADDRESS_MIN, LOCONET_ADDRESS_MAX, &address)) {
        return false;
    }
    *out = (uint16_t)address;
    return true;
}

esp_err_t api_get_switch(httpd_req_t *const req) {
    uint16_t address;
    if (!api_switch_address(req, &address)) {
        return api_reply_bad_request(req, "address must be 1 to 2048");
    }
    const GatewayState *const state = gateway_lock();
    const LayoutSwitch *const switch_ = layout_switch(&state->layout, address);
    cJSON *const body = switch_ ? json_switch(switch_) : NULL;
    gateway_unlock();
    if (!body) {
        return api_reply_not_found(req, "This switch hasn't been seen on the bus");
    }
    return web_server_send_json(req, API_OK, body);
}

esp_err_t api_set_switch(httpd_req_t *const req) {
    uint16_t address;
    if (!api_switch_address(req, &address)) {
        return api_reply_bad_request(req, "address must be 1 to 2048");
    }
    cJSON *const request = web_server_read_json(req, API_BODY_MAX_SIZE);
    LocoNetSwitchDirection direction;
    const bool parsed = json_parse_switch_direction(request, &direction);
    cJSON_Delete(request);
    if (!parsed) {
        return api_reply_bad_request(req, "direction must be closed or thrown");
    }
    const ControlResult result = control_set_switch(address, direction);
    if (result != CONTROL_OK) {
        return api_reply_control_error(req, result);
    }
    cJSON *const body = cJSON_CreateObject();
    cJSON_AddNumberToObject(body, "address", address);
    cJSON_AddStringToObject(body, "direction", json_switch_direction_name(direction));
    return web_server_send_json(req, API_ACCEPTED, body);
}

esp_err_t api_list_sensors(httpd_req_t *const req) {
    return api_send_layout(req, json_sensors);
}
