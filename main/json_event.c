/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_event.h"

#include "json_layout.h"
#include "json_packet.h"
#include "json_status.h"
#include "json_throttle.h"
#include "json_train.h"

cJSON *json_event(const char *const type, const char *const field, cJSON *const item) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "type", type);
    cJSON_AddItemToObject(object, field, item);
    return object;
}

cJSON *json_snapshot(const GatewayState *const state, const Status *const status, const int64_t ts_ms) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "type", "snapshot");
    cJSON_AddNumberToObject(object, "ts", (double)ts_ms);
    cJSON_AddItemToObject(object, "status", json_status(status));
    cJSON_AddItemToObject(object, "power", json_power(&state->layout.power));
    cJSON_AddItemToObject(object, "slots", json_slots(&state->layout));
    cJSON_AddItemToObject(object, "switches", json_switches(&state->layout));
    cJSON_AddItemToObject(object, "sensors", json_sensors(&state->layout));
    cJSON_AddItemToObject(object, "throttles", json_throttles(&state->throttles));
    cJSON_AddItemToObject(object, "packets", json_packets(&state->packets));
    cJSON_AddItemToObject(object, "train", json_train_status(&state->train, ts_ms));
    return object;
}
