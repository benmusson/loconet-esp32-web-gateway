/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_layout.h"

#define JSON_SLOT_FUNCTION_COUNT 13
#define JSON_SLOT_F9 9

static const char *const json_power_names[] = {
    [LAYOUT_POWER_UNKNOWN] = "unknown",
    [LAYOUT_POWER_ON] = "on",
    [LAYOUT_POWER_OFF] = "off",
    [LAYOUT_POWER_EMERGENCY_STOP] = "emergency_stop",
};

static const char *const json_activity_names[] = {
    [LOCONET_SLOT_ACTIVITY_FREE] = "free",
    [LOCONET_SLOT_ACTIVITY_COMMON] = "common",
    [LOCONET_SLOT_ACTIVITY_IDLE] = "idle",
    [LOCONET_SLOT_ACTIVITY_IN_USE] = "in_use",
};

static const char *const json_consist_names[] = {
    [LOCONET_SLOT_CONSIST_NONE] = "none",
    [LOCONET_SLOT_CONSIST_TOP] = "top",
    [LOCONET_SLOT_CONSIST_MID] = "mid",
    [LOCONET_SLOT_CONSIST_MEMBER] = "member",
};

static const char *const json_speed_steps_names[] = {
    [LOCONET_SPEED_STEPS_28] = "28",
    [LOCONET_SPEED_STEPS_28_TRINARY] = "28_trinary",
    [LOCONET_SPEED_STEPS_14] = "14",
    [LOCONET_SPEED_STEPS_128] = "128",
};

static const char *const json_source_names[] = {
    [LOCONET_INPUT_SOURCE_AUX] = "aux",
    [LOCONET_INPUT_SOURCE_SWITCH] = "switch",
};

static const char *const json_input_state_names[] = {
    [LOCONET_INPUT_STATE_OFF] = "off",
    [LOCONET_INPUT_STATE_ON] = "on",
};

const char *json_direction_name(const LocoNetDirection direction) {
    return direction == LOCONET_DIRECTION_FORWARD ? "forward" : "reverse";
}

const char *json_slot_activity_name(const LocoNetSlotActivity activity) {
    return json_activity_names[activity];
}

const char *json_speed_steps_name(const LocoNetSpeedSteps speed_steps) {
    return json_speed_steps_names[speed_steps];
}

const char *json_switch_direction_name(const LocoNetSwitchDirection direction) {
    return direction == LOCONET_SWITCH_DIRECTION_CLOSED ? "closed" : "thrown";
}

static void json_add_time(cJSON *const object, const char *const name, const int64_t ms) {
    if (ms == LAYOUT_NEVER) {
        cJSON_AddNullToObject(object, name);
    } else {
        cJSON_AddNumberToObject(object, name, (double)ms);
    }
}

cJSON *json_power(const LayoutPower *const power) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "state", json_power_names[power->state]);
    json_add_time(object, "updated_ms", power->updated_ms);
    return object;
}

static cJSON *json_slot_status(const LocoNetSlotStatus *const status) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "activity", json_slot_activity_name(status->activity));
    cJSON_AddStringToObject(object, "consist", json_consist_names[status->consist]);
    cJSON_AddStringToObject(object, "speed_steps", json_speed_steps_name(status->speed_steps));
    cJSON_AddBoolToObject(object, "advanced_consisting", status->advanced_consisting);
    return object;
}

static cJSON *json_track(const LocoNetTrackStatus *const track) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddBoolToObject(object, "power", track->power);
    cJSON_AddBoolToObject(object, "running", track->running);
    cJSON_AddBoolToObject(object, "loconet_1_1", track->loconet_1_1);
    cJSON_AddBoolToObject(object, "programming_busy", track->programming_busy);
    return object;
}

static cJSON *json_slot_functions(const LayoutSlot *const slot) {
    cJSON *const array = cJSON_CreateArray();
    for (int function = 0; function < JSON_SLOT_FUNCTION_COUNT; function++) {
        const bool known = function < JSON_SLOT_F9 || slot->f9_f12_seen;
        const bool on = (slot->data.functions & LOCONET_FUNCTION(function)) != 0;
        cJSON_AddItemToArray(array, known ? cJSON_CreateBool(on) : cJSON_CreateNull());
    }
    return array;
}

cJSON *json_slot(const LayoutSlot *const slot) {
    const LocoNetMessageSlotData *const data = &slot->data;
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "slot", data->slot);
    cJSON_AddItemToObject(object, "status", json_slot_status(&data->status));
    cJSON_AddNumberToObject(object, "address", data->address);
    cJSON_AddNumberToObject(object, "speed", data->speed);
    cJSON_AddStringToObject(object, "direction", json_direction_name(data->direction));
    cJSON_AddItemToObject(object, "functions", json_slot_functions(slot));
    cJSON_AddItemToObject(object, "track", json_track(&data->track));
    cJSON_AddNumberToObject(object, "throttle_id", data->throttle_id);
    cJSON_AddNumberToObject(object, "updated_ms", (double)slot->updated_ms);
    return object;
}

cJSON *json_switch(const LayoutSwitch *const switch_) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "address", switch_->address);
    cJSON_AddStringToObject(object, "direction", json_switch_direction_name(switch_->direction));
    cJSON_AddNumberToObject(object, "updated_ms", (double)switch_->updated_ms);
    return object;
}

cJSON *json_sensor(const LayoutSensor *const sensor) {
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "address", sensor->address);
    cJSON_AddStringToObject(object, "source", json_source_names[sensor->source]);
    cJSON_AddStringToObject(object, "state", json_input_state_names[sensor->state]);
    cJSON_AddNumberToObject(object, "updated_ms", (double)sensor->updated_ms);
    return object;
}

cJSON *json_slots(const Layout *const layout) {
    cJSON *const array = cJSON_CreateArray();
    for (uint8_t slot = LAYOUT_SLOT_FIRST; slot <= LAYOUT_SLOT_LAST; slot++) {
        if (layout->slots[slot].seen) {
            cJSON_AddItemToArray(array, json_slot(&layout->slots[slot]));
        }
    }
    return array;
}

cJSON *json_switches(const Layout *const layout) {
    cJSON *const array = cJSON_CreateArray();
    for (uint16_t i = 0; i < layout->switch_count; i++) {
        cJSON_AddItemToArray(array, json_switch(&layout->switches[i]));
    }
    return array;
}

cJSON *json_sensors(const Layout *const layout) {
    cJSON *const array = cJSON_CreateArray();
    for (uint16_t i = 0; i < layout->sensor_count; i++) {
        cJSON_AddItemToArray(array, json_sensor(&layout->sensors[i]));
    }
    return array;
}
