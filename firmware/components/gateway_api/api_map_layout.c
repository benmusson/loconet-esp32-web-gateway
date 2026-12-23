/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_layout.h"

#define API_MAP_SLOT_FUNCTION_COUNT 13
#define API_MAP_SLOT_F9 9

static const ApiPowerState api_map_power_states[] = {
    [LAYOUT_POWER_UNKNOWN] = API_POWER_STATE_UNKNOWN,
    [LAYOUT_POWER_ON] = API_POWER_STATE_ON,
    [LAYOUT_POWER_OFF] = API_POWER_STATE_OFF,
    [LAYOUT_POWER_EMERGENCY_STOP] = API_POWER_STATE_EMERGENCY_STOP,
};

static const LayoutPowerState api_map_power_requests[] = {
    [API_SET_POWER_BODY_STATE_ON] = LAYOUT_POWER_ON,
    [API_SET_POWER_BODY_STATE_OFF] = LAYOUT_POWER_OFF,
    [API_SET_POWER_BODY_STATE_EMERGENCY_STOP] = LAYOUT_POWER_EMERGENCY_STOP,
};

static const ApiSlotStatusActivity api_map_activities[] = {
    [LOCONET_SLOT_ACTIVITY_FREE] = API_SLOT_STATUS_ACTIVITY_FREE,
    [LOCONET_SLOT_ACTIVITY_COMMON] = API_SLOT_STATUS_ACTIVITY_COMMON,
    [LOCONET_SLOT_ACTIVITY_IDLE] = API_SLOT_STATUS_ACTIVITY_IDLE,
    [LOCONET_SLOT_ACTIVITY_IN_USE] = API_SLOT_STATUS_ACTIVITY_IN_USE,
};

static const ApiSlotStatusConsist api_map_consists[] = {
    [LOCONET_SLOT_CONSIST_NONE] = API_SLOT_STATUS_CONSIST_NONE,
    [LOCONET_SLOT_CONSIST_TOP] = API_SLOT_STATUS_CONSIST_TOP,
    [LOCONET_SLOT_CONSIST_MID] = API_SLOT_STATUS_CONSIST_MID,
    [LOCONET_SLOT_CONSIST_MEMBER] = API_SLOT_STATUS_CONSIST_MEMBER,
};

static const ApiSpeedSteps api_map_speed_steps_table[] = {
    [LOCONET_SPEED_STEPS_28] = API_SPEED_STEPS_28,
    [LOCONET_SPEED_STEPS_28_TRINARY] = API_SPEED_STEPS_28_TRINARY,
    [LOCONET_SPEED_STEPS_14] = API_SPEED_STEPS_14,
    [LOCONET_SPEED_STEPS_128] = API_SPEED_STEPS_128,
};

ApiDirection api_map_direction(const LocoNetDirection direction) {
    return direction == LOCONET_DIRECTION_FORWARD ? API_DIRECTION_FORWARD : API_DIRECTION_REVERSE;
}

LocoNetDirection api_map_loconet_direction(const ApiDirection direction) {
    return direction == API_DIRECTION_FORWARD ? LOCONET_DIRECTION_FORWARD : LOCONET_DIRECTION_REVERSE;
}

ApiSpeedSteps api_map_speed_steps(const LocoNetSpeedSteps speed_steps) {
    return api_map_speed_steps_table[speed_steps];
}

ApiSlotStatusActivity api_map_activity(const LocoNetSlotActivity activity) {
    return api_map_activities[activity];
}

LayoutPowerState api_map_power_request(const ApiSetPowerBodyState state) {
    return api_map_power_requests[state];
}

LocoNetSwitchDirection api_map_switch_request(const ApiSwitchDirection direction) {
    return direction == API_SWITCH_DIRECTION_CLOSED ? LOCONET_SWITCH_DIRECTION_CLOSED : LOCONET_SWITCH_DIRECTION_THROWN;
}

ApiSwitchDirection api_map_switch_direction(const LocoNetSwitchDirection direction) {
    return direction == LOCONET_SWITCH_DIRECTION_CLOSED ? API_SWITCH_DIRECTION_CLOSED : API_SWITCH_DIRECTION_THROWN;
}

static void api_map_time(const int64_t ms, bool *const has, int64_t *const out) {
    *has = ms != LAYOUT_NEVER;
    *out = *has ? ms : 0;
}

void api_map_power(const LayoutPower *const power, ApiPower *const out) {
    *out = (ApiPower){.state = api_map_power_states[power->state]};
    api_map_time(power->updated_ms, &out->has_updated_ms, &out->updated_ms);
}

static void api_map_slot_functions(const LayoutSlot *const slot, ApiSlot *const out) {
    for (int function = 0; function < API_MAP_SLOT_FUNCTION_COUNT; function++) {
        out->has_functions[function] = function < API_MAP_SLOT_F9 || slot->f9_f12_seen;
        out->functions[function] = (slot->data.functions & LOCONET_FUNCTION(function)) != 0;
    }
}

void api_map_slot(const LayoutSlot *const slot, ApiSlot *const out) {
    const LocoNetMessageSlotData *const data = &slot->data;
    const ApiSlotStatus status = {
        .activity = api_map_activity(data->status.activity),
        .consist = api_map_consists[data->status.consist],
        .speed_steps = api_map_speed_steps(data->status.speed_steps),
        .advanced_consisting = data->status.advanced_consisting,
    };
    const ApiSlotTrack track = {
        .power = data->track.power,
        .running = data->track.running,
        .loconet_1_1 = data->track.loconet_1_1,
        .programming_busy = data->track.programming_busy,
    };
    *out = (ApiSlot){
        .slot = data->slot,
        .status = status,
        .address = data->address,
        .speed = data->speed,
        .direction = api_map_direction(data->direction),
        .track = track,
        .throttle_id = data->throttle_id,
        .updated_ms = slot->updated_ms,
    };
    api_map_slot_functions(slot, out);
}

void api_map_switch(const LayoutSwitch *const switch_, ApiSwitch *const out) {
    *out = (ApiSwitch){
        .address = switch_->address,
        .direction = api_map_switch_direction(switch_->direction),
        .updated_ms = switch_->updated_ms,
    };
}

void api_map_sensor(const LayoutSensor *const sensor, ApiSensor *const out) {
    *out = (ApiSensor){
        .address = sensor->address,
        .source = sensor->source == LOCONET_INPUT_SOURCE_SWITCH ? API_SENSOR_SOURCE_SWITCH : API_SENSOR_SOURCE_AUX,
        .state = sensor->state == LOCONET_INPUT_STATE_ON ? API_SENSOR_STATE_ON : API_SENSOR_STATE_OFF,
        .updated_ms = sensor->updated_ms,
    };
}

static bool api_map_slot_at(ApiMapLayoutCursor *const cursor, ApiSlot *const out) {
    const LayoutSlot *const slots = cursor->layout->slots;
    while (cursor->next <= LAYOUT_SLOT_LAST && !slots[cursor->next].seen) cursor->next++;
    if (cursor->next > LAYOUT_SLOT_LAST) return false;
    api_map_slot(&slots[cursor->next++], out);
    return true;
}

static bool api_map_switch_at(ApiMapLayoutCursor *const cursor, ApiSwitch *const out) {
    if (cursor->next >= cursor->layout->switch_count) return false;
    api_map_switch(&cursor->layout->switches[cursor->next++], out);
    return true;
}

static bool api_map_sensor_at(ApiMapLayoutCursor *const cursor, ApiSensor *const out) {
    if (cursor->next >= cursor->layout->sensor_count) return false;
    api_map_sensor(&cursor->layout->sensors[cursor->next++], out);
    return true;
}

static bool api_map_next_slot(void *const context, ApiSlot *const out) {
    ApiMapLayoutCursor *const cursor = context;
    api_map_take(cursor->lock);
    const bool found = api_map_slot_at(cursor, out);
    api_map_give(cursor->lock);
    return found;
}

static bool api_map_next_switch(void *const context, ApiSwitch *const out) {
    ApiMapLayoutCursor *const cursor = context;
    api_map_take(cursor->lock);
    const bool found = api_map_switch_at(cursor, out);
    api_map_give(cursor->lock);
    return found;
}

static bool api_map_next_sensor(void *const context, ApiSensor *const out) {
    ApiMapLayoutCursor *const cursor = context;
    api_map_take(cursor->lock);
    const bool found = api_map_sensor_at(cursor, out);
    api_map_give(cursor->lock);
    return found;
}

ApiSlotList api_map_slots(ApiMapLayoutCursor *const cursor, const Layout *const layout, const ApiMapLock *const lock) {
    *cursor = (ApiMapLayoutCursor){.layout = layout, .lock = lock, .next = LAYOUT_SLOT_FIRST};
    return (ApiSlotList){.context = cursor, .next = api_map_next_slot};
}

ApiSwitchList api_map_switches(
    ApiMapLayoutCursor *const cursor,
    const Layout *const layout,
    const ApiMapLock *const lock
) {
    *cursor = (ApiMapLayoutCursor){.layout = layout, .lock = lock, .next = 0};
    return (ApiSwitchList){.context = cursor, .next = api_map_next_switch};
}

ApiSensorList api_map_sensors(
    ApiMapLayoutCursor *const cursor,
    const Layout *const layout,
    const ApiMapLock *const lock
) {
    *cursor = (ApiMapLayoutCursor){.layout = layout, .lock = lock, .next = 0};
    return (ApiSensorList){.context = cursor, .next = api_map_next_sensor};
}
