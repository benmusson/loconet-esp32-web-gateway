/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_throttle.h"

#include "api_map_layout.h"

static const ApiThrottleState api_map_throttle_states[] = {
    [THROTTLE_REQUESTING] = API_THROTTLE_STATE_REQUESTING,
    [THROTTLE_CLAIMING] = API_THROTTLE_STATE_CLAIMING,
    [THROTTLE_IN_USE] = API_THROTTLE_STATE_IN_USE,
    [THROTTLE_FAILED] = API_THROTTLE_STATE_FAILED,
    [THROTTLE_LOST] = API_THROTTLE_STATE_LOST,
    [THROTTLE_RELEASED] = API_THROTTLE_STATE_RELEASED,
};

static const ApiThrottleError api_map_throttle_errors[] = {
    [THROTTLE_ERROR_NO_FREE_SLOT] = API_THROTTLE_ERROR_NO_FREE_SLOT,
    [THROTTLE_ERROR_IN_USE] = API_THROTTLE_ERROR_IN_USE,
    [THROTTLE_ERROR_REFUSED] = API_THROTTLE_ERROR_REFUSED,
    [THROTTLE_ERROR_TIMEOUT] = API_THROTTLE_ERROR_TIMEOUT,
    [THROTTLE_ERROR_SEND_FAILED] = API_THROTTLE_ERROR_SEND_FAILED,
};

void api_map_functions(const uint32_t functions, bool out[THROTTLE_FUNCTION_COUNT]) {
    for (int function = 0; function < THROTTLE_FUNCTION_COUNT; function++) {
        out[function] = (functions & LOCONET_FUNCTION(function)) != 0;
    }
}

void api_map_throttle(const Throttle *const throttle, ApiThrottle *const out) {
    *out = (ApiThrottle){
        .address = throttle->address,
        .state = api_map_throttle_states[throttle->state],
        .has_error = throttle->error != THROTTLE_ERROR_NONE,
        .error = api_map_throttle_errors[throttle->error],
        .has_slot = throttle->slot.slot != 0,
        .slot = throttle->slot.slot,
        .speed = throttle->speed,
        .emergency_stop = throttle->emergency_stop,
        .direction = api_map_direction(throttle->direction),
        .speed_steps = api_map_speed_steps(throttle->slot.status.speed_steps),
    };
    api_map_functions(throttle->functions, out->functions);
}

static bool api_map_throttle_at(ApiMapThrottleCursor *const cursor, ApiThrottle *const out) {
    while (cursor->next < THROTTLE_CAPACITY && !cursor->table->throttles[cursor->next].active) cursor->next++;
    if (cursor->next >= THROTTLE_CAPACITY) return false;
    api_map_throttle(&cursor->table->throttles[cursor->next++], out);
    return true;
}

static bool api_map_next_throttle(void *const context, ApiThrottle *const out) {
    ApiMapThrottleCursor *const cursor = context;
    api_map_take(cursor->lock);
    const bool found = api_map_throttle_at(cursor, out);
    api_map_give(cursor->lock);
    return found;
}

ApiThrottleList api_map_throttles(
    ApiMapThrottleCursor *const cursor,
    const ThrottleTable *const table,
    const ApiMapLock *const lock
) {
    *cursor = (ApiMapThrottleCursor){.table = table, .lock = lock, .next = 0};
    return (ApiThrottleList){.context = cursor, .next = api_map_next_throttle};
}

ThrottleDrive api_map_throttle_drive(const ApiDriveThrottleBody *const body) {
    const ThrottleDrive drive = {
        .set_speed = body->has_speed,
        .speed = body->speed,
        .set_direction = body->has_direction,
        .direction = api_map_loconet_direction(body->direction),
        .emergency_stop = body->has_emergency_stop,
        .function_mask = body->has_functions ? body->functions.mask : 0,
        .functions = body->has_functions ? body->functions.values : 0,
    };
    return drive;
}
