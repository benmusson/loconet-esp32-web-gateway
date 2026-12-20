/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_request.h"

#include <stdlib.h>
#include <string.h>

typedef struct JsonName {
    const char *name;
    int value;
} JsonName;

static const JsonName json_power_requests[] = {
    {"on", LAYOUT_POWER_ON},
    {"off", LAYOUT_POWER_OFF},
    {"emergency_stop", LAYOUT_POWER_EMERGENCY_STOP},
};

static const JsonName json_switch_directions[] = {
    {"closed", LOCONET_SWITCH_DIRECTION_CLOSED},
    {"thrown", LOCONET_SWITCH_DIRECTION_THROWN},
};

static const JsonName json_directions[] = {
    {"forward", LOCONET_DIRECTION_FORWARD},
    {"reverse", LOCONET_DIRECTION_REVERSE},
};

static bool json_lookup(const cJSON *const item, const JsonName *const names, const size_t count, int *const out) {
    if (!cJSON_IsString(item)) {
        return false;
    }
    for (size_t i = 0; i < count; i++) {
        if (strcmp(item->valuestring, names[i].name) == 0) {
            *out = names[i].value;
            return true;
        }
    }
    return false;
}

static bool json_integer(const cJSON *const item, const int minimum, const int maximum, int *const out) {
    if (!cJSON_IsNumber(item)) {
        return false;
    }
    const double value = item->valuedouble;
    if (value != (double)(int)value || value < minimum || value > maximum) {
        return false;
    }
    *out = (int)value;
    return true;
}

bool json_parse_power(const cJSON *const body, LayoutPowerState *const out) {
    int state;
    const size_t count = sizeof(json_power_requests) / sizeof(json_power_requests[0]);
    if (!json_lookup(cJSON_GetObjectItemCaseSensitive(body, "state"), json_power_requests, count, &state)) {
        return false;
    }
    *out = (LayoutPowerState)state;
    return true;
}

bool json_parse_switch_direction(const cJSON *const body, LocoNetSwitchDirection *const out) {
    int direction;
    const cJSON *const item = cJSON_GetObjectItemCaseSensitive(body, "direction");
    const size_t count = sizeof(json_switch_directions) / sizeof(json_switch_directions[0]);
    if (!json_lookup(item, json_switch_directions, count, &direction)) {
        return false;
    }
    *out = (LocoNetSwitchDirection)direction;
    return true;
}

bool json_parse_acquire(const cJSON *const body, uint16_t *const address, bool *const steal) {
    int value;
    if (!json_integer(cJSON_GetObjectItemCaseSensitive(body, "address"), 0, THROTTLE_ADDRESS_MAX, &value)) {
        return false;
    }
    const cJSON *const steal_item = cJSON_GetObjectItemCaseSensitive(body, "steal");
    if (steal_item && !cJSON_IsBool(steal_item)) {
        return false;
    }
    *address = (uint16_t)value;
    *steal = cJSON_IsTrue(steal_item);
    return true;
}

static bool json_parse_function_number(const char *const key, int *const out) {
    char *end;
    const long function = strtol(key, &end, 10);
    const bool digits_only = end != key && *end == '\0' && key[0] >= '0' && key[0] <= '9';
    const bool leading_zero = key[0] == '0' && key[1] != '\0';
    if (!digits_only || leading_zero || function >= THROTTLE_FUNCTION_COUNT) {
        return false;
    }
    *out = (int)function;
    return true;
}

static bool json_parse_functions(const cJSON *const functions, ThrottleDrive *const out) {
    if (!functions) {
        return true;
    }
    if (!cJSON_IsObject(functions)) {
        return false;
    }
    const cJSON *entry;
    cJSON_ArrayForEach(entry, functions) {
        int function;
        if (!json_parse_function_number(entry->string, &function) || !cJSON_IsBool(entry)) {
            return false;
        }
        out->function_mask |= LOCONET_FUNCTION(function);
        if (cJSON_IsTrue(entry)) {
            out->functions |= LOCONET_FUNCTION(function);
        }
    }
    return true;
}

static bool json_parse_drive_speed(const cJSON *const speed, ThrottleDrive *const out) {
    if (!speed) {
        return true;
    }
    int value;
    if (!json_integer(speed, 0, THROTTLE_SPEED_MAX, &value)) {
        return false;
    }
    out->set_speed = true;
    out->speed = (uint8_t)value;
    return true;
}

static bool json_parse_drive_direction(const cJSON *const direction, ThrottleDrive *const out) {
    if (!direction) {
        return true;
    }
    int value;
    if (!json_lookup(direction, json_directions, sizeof(json_directions) / sizeof(json_directions[0]), &value)) {
        return false;
    }
    out->set_direction = true;
    out->direction = (LocoNetDirection)value;
    return true;
}

static bool json_parse_emergency_stop(const cJSON *const emergency_stop, ThrottleDrive *const out) {
    if (!emergency_stop) {
        return true;
    }
    if (!cJSON_IsTrue(emergency_stop)) {
        return false;
    }
    out->emergency_stop = true;
    return true;
}

bool json_parse_drive(const cJSON *const body, ThrottleDrive *const out) {
    *out = (ThrottleDrive){.set_speed = false};
    if (!cJSON_IsObject(body)) {
        return false;
    }
    return json_parse_drive_speed(cJSON_GetObjectItemCaseSensitive(body, "speed"), out)
        && json_parse_drive_direction(cJSON_GetObjectItemCaseSensitive(body, "direction"), out)
        && json_parse_emergency_stop(cJSON_GetObjectItemCaseSensitive(body, "emergency_stop"), out)
        && json_parse_functions(cJSON_GetObjectItemCaseSensitive(body, "functions"), out);
}
