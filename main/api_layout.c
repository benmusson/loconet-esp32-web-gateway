/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>

#include "api_map_layout.h"
#include "api_reply.h"
#include "api_routes.h"
#include "gateway.h"

#define API_NO_MEMORY "Out of memory"

esp_err_t api_get_power(httpd_req_t *const req) {
    ApiPower power;
    api_map_power(&gateway_lock()->layout.power, &power);
    gateway_unlock();
    return api_get_power_ok(req, &power);
}

esp_err_t api_set_power(httpd_req_t *const req, const ApiSetPowerBody *const body) {
    LayoutPower power;
    const ControlResult result = control_set_power(api_map_power_request(body->state), &power);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    ApiPower reply;
    api_map_power(&power, &reply);
    return api_set_power_accepted(req, &reply);
}

esp_err_t api_list_slots(httpd_req_t *const req) {
    GatewayState *const state = gateway_copy();
    if (!state) return api_reply_internal(req, API_NO_MEMORY);
    ApiMapLayoutCursor cursor;
    const ApiSlotList slots = api_map_slots(&cursor, &state->layout);
    const esp_err_t result = api_list_slots_ok(req, &slots);
    free(state);
    return result;
}

esp_err_t api_scan_slots(httpd_req_t *const req) {
    uint8_t count;
    const ControlResult result = control_scan_slots(&count);
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    const ApiScanSlotsResponse reply = {.slots = count};
    return api_scan_slots_accepted(req, &reply);
}

esp_err_t api_get_slot(httpd_req_t *const req, const uint8_t number) {
    ApiSlot slot;
    const GatewayState *const state = gateway_lock();
    const LayoutSlot *const seen = layout_slot(&state->layout, number);
    if (seen) api_map_slot(seen, &slot);
    gateway_unlock();
    if (!seen) return api_reply_not_found(req, "This slot hasn't been seen on the bus");
    return api_get_slot_ok(req, &slot);
}

esp_err_t api_list_switches(httpd_req_t *const req) {
    GatewayState *const state = gateway_copy();
    if (!state) return api_reply_internal(req, API_NO_MEMORY);
    ApiMapLayoutCursor cursor;
    const ApiSwitchList switches = api_map_switches(&cursor, &state->layout);
    const esp_err_t result = api_list_switches_ok(req, &switches);
    free(state);
    return result;
}

esp_err_t api_get_switch(httpd_req_t *const req, const uint16_t address) {
    ApiSwitch switch_;
    const GatewayState *const state = gateway_lock();
    const LayoutSwitch *const seen = layout_switch(&state->layout, address);
    if (seen) api_map_switch(seen, &switch_);
    gateway_unlock();
    if (!seen) return api_reply_not_found(req, "This switch hasn't been seen on the bus");
    return api_get_switch_ok(req, &switch_);
}

esp_err_t api_set_switch(httpd_req_t *const req, const uint16_t address, const ApiSetSwitchBody *const body) {
    const ControlResult result = control_set_switch(address, api_map_switch_request(body->direction));
    if (result != CONTROL_OK) return api_reply_control_error(req, result);
    const ApiSetSwitchResponse reply = {.address = address, .direction = body->direction};
    return api_set_switch_accepted(req, &reply);
}

esp_err_t api_list_sensors(httpd_req_t *const req) {
    GatewayState *const state = gateway_copy();
    if (!state) return api_reply_internal(req, API_NO_MEMORY);
    ApiMapLayoutCursor cursor;
    const ApiSensorList sensors = api_map_sensors(&cursor, &state->layout);
    const esp_err_t result = api_list_sensors_ok(req, &sensors);
    free(state);
    return result;
}
