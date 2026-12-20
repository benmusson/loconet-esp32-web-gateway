#pragma once

#include <stdint.h>

#include "cJSON.h"
#include "loconet.h"

/*
 * Cache of layout state, built passively from LocoNet traffic:
 * track power, loco slots, switch positions and sensor states.
 * Changes are reported to the change callback as JSON events.
 */

typedef enum {
    LAYOUT_POWER_UNKNOWN = -1,
    LAYOUT_POWER_OFF = 0,
    LAYOUT_POWER_ON = 1,
    LAYOUT_POWER_ESTOP = 2,   /* power on, all locos stopped (OPC_IDLE / TRK paused) */
} layout_power_t;

typedef enum {
    LAYOUT_SLOT_FILTER_ALL,       /* every slot seen */
    LAYOUT_SLOT_FILTER_ACTIVE,    /* in_use or common */
} layout_slot_filter_t;

/* Called (from the bridge task) with a JSON event for each state change. */
typedef void (*layout_change_cb_t)(const char *json, size_t len);

void layout_state_init(layout_change_cb_t on_change);

/* Feed one received (or sent) packet. */
void layout_state_handle(const LocoNetMessageRaw *msg, int64_t now_ms);

bool layout_state_slot_known(int slot);

layout_power_t layout_state_power(void);
const char *layout_power_name(layout_power_t power);

/* JSON builders for the REST API. Return NULL when not found. Caller frees. */
cJSON *layout_state_power_json(void);
cJSON *layout_state_slots_json(layout_slot_filter_t filter);
cJSON *layout_state_slot_json(int slot);
cJSON *layout_state_switches_json(void);
cJSON *layout_state_switch_json(int address);
cJSON *layout_state_sensors_json(void);
cJSON *layout_state_sensor_json(int address);
