/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_throttle.h"

#include "json_layout.h"

static const char *const json_throttle_states[] = {
    [THROTTLE_REQUESTING] = "requesting",
    [THROTTLE_CLAIMING] = "claiming",
    [THROTTLE_IN_USE] = "in_use",
    [THROTTLE_FAILED] = "failed",
    [THROTTLE_LOST] = "lost",
    [THROTTLE_RELEASED] = "released",
};

static const char *const json_throttle_errors[] = {
    [THROTTLE_ERROR_NONE] = NULL,
    [THROTTLE_ERROR_NO_FREE_SLOT] = "no_free_slot",
    [THROTTLE_ERROR_IN_USE] = "in_use",
    [THROTTLE_ERROR_REFUSED] = "refused",
    [THROTTLE_ERROR_TIMEOUT] = "timeout",
    [THROTTLE_ERROR_SEND_FAILED] = "send_failed",
};

static cJSON *json_throttle_functions(const uint32_t functions) {
    cJSON *const array = cJSON_CreateArray();
    for (int function = 0; function < THROTTLE_FUNCTION_COUNT; function++) {
        cJSON_AddItemToArray(array, cJSON_CreateBool((functions & LOCONET_FUNCTION(function)) != 0));
    }
    return array;
}

static cJSON *json_throttle_error(const ThrottleError error) {
    const char *const name = json_throttle_errors[error];
    return name ? cJSON_CreateString(name) : cJSON_CreateNull();
}

static cJSON *json_throttle_slot(const Throttle *const throttle) {
    return throttle->slot.slot == 0 ? cJSON_CreateNull() : cJSON_CreateNumber(throttle->slot.slot);
}

cJSON *json_throttle(const Throttle *const throttle) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "address", throttle->address);
    cJSON_AddStringToObject(object, "state", json_throttle_states[throttle->state]);
    cJSON_AddItemToObject(object, "error", json_throttle_error(throttle->error));
    cJSON_AddItemToObject(object, "slot", json_throttle_slot(throttle));
    cJSON_AddNumberToObject(object, "speed", throttle->speed);
    cJSON_AddBoolToObject(object, "emergency_stop", throttle->emergency_stop);
    cJSON_AddStringToObject(object, "direction", json_direction_name(throttle->direction));
    cJSON_AddItemToObject(object, "functions", json_throttle_functions(throttle->functions));
    cJSON_AddStringToObject(object, "speed_steps", json_speed_steps_name(throttle->slot.status.speed_steps));
    return object;
}

cJSON *json_throttles(const ThrottleTable *const table) {
    cJSON *const array = cJSON_CreateArray();
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        if (table->throttles[i].active) {
            cJSON_AddItemToArray(array, json_throttle(&table->throttles[i]));
        }
    }
    return array;
}
