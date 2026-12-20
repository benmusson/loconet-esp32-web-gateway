#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"

#include "layout_state.h"
#include "loconet_json.h"

#define MAX_SWITCHES 256
#define MAX_SENSORS  512

typedef struct {
    bool known;
    int64_t updated_ms;
    LocoNetMessageSlotData data;
    int f9_12;                      /* F9..F12 bits, -1 until seen */
} slot_entry_t;

typedef struct {
    uint16_t address;               /* 0 = unused entry */
    LocoNetSwitchDirection position;
    int64_t updated_ms;
} switch_entry_t;

typedef struct {
    uint16_t address;               /* 0 = unused entry */
    bool occupied;
    int64_t updated_ms;
} sensor_entry_t;

static SemaphoreHandle_t s_lock;
static layout_change_cb_t s_on_change;

static layout_power_t s_power = LAYOUT_POWER_UNKNOWN;
static int64_t s_power_updated_ms = -1;
static slot_entry_t s_slots[LOCONET_SLOT_MAX + 1];
static switch_entry_t s_switches[MAX_SWITCHES];
static sensor_entry_t s_sensors[MAX_SENSORS];

/* ---------- JSON field helpers (call with lock held) ---------- */

const char *layout_power_name(layout_power_t power) {
    switch (power) {
    case LAYOUT_POWER_OFF: return "off";
    case LAYOUT_POWER_ON: return "on";
    case LAYOUT_POWER_ESTOP: return "estop";
    default: return "unknown";
    }
}

static void add_updated(cJSON *obj, int64_t updated_ms) {
    if (updated_ms >= 0) cJSON_AddNumberToObject(obj, "updated_ms", (double)updated_ms);
    else cJSON_AddNullToObject(obj, "updated_ms");
}

static void power_fields(cJSON *obj) {
    cJSON_AddStringToObject(obj, "state", layout_power_name(s_power));
    add_updated(obj, s_power_updated_ms);
}

static void slot_fields(cJSON *obj, const slot_entry_t *e) {
    loconet_slot_add_fields(obj, &e->data, e->f9_12 >= 0 ? e->f9_12 : 0);
    add_updated(obj, e->updated_ms);
}

static void switch_fields(cJSON *obj, const switch_entry_t *e) {
    cJSON_AddNumberToObject(obj, "address", e->address);
    cJSON_AddStringToObject(obj, "position", e->position == LOCONET_SWITCH_DIRECTION_CLOSED ? "closed" : "thrown");
    add_updated(obj, e->updated_ms);
}

static void sensor_fields(cJSON *obj, const sensor_entry_t *e) {
    cJSON_AddNumberToObject(obj, "address", e->address);
    cJSON_AddStringToObject(obj, "state", e->occupied ? "occupied" : "free");
    add_updated(obj, e->updated_ms);
}

static cJSON *event(const char *type, int64_t now_ms) {
    cJSON *ev = cJSON_CreateObject();
    cJSON_AddStringToObject(ev, "type", type);
    cJSON_AddNumberToObject(ev, "ts", (double)now_ms);
    return ev;
}

/* ---------- lookups (lock held) ---------- */

/* Find an entry by address; with create, claim an empty entry or, when the
 * table is full, reuse the least recently updated one. */
#define DEFINE_FIND(name, type, table, max)                                   \
    static type *name(uint16_t address, bool create) {                        \
        type *empty = NULL, *oldest = &table[0];                              \
        for (int i = 0; i < (max); i++) {                                     \
            type *e = &table[i];                                              \
            if (e->address == address) return e;                              \
            if (e->address == 0) { if (!empty) empty = e; }                   \
            else if (e->updated_ms < oldest->updated_ms) oldest = e;          \
        }                                                                     \
        if (!create) return NULL;                                             \
        type *e = empty ? empty : oldest;                                     \
        memset(e, 0, sizeof(*e));                                             \
        e->address = address;                                                 \
        e->updated_ms = -1;                                                   \
        return e;                                                             \
    }

DEFINE_FIND(switch_find, switch_entry_t, s_switches, MAX_SWITCHES)
DEFINE_FIND(sensor_find, sensor_entry_t, s_sensors, MAX_SENSORS)

/* ---------- updates (lock held; return an event or NULL) ---------- */

static cJSON *set_power(layout_power_t power, int64_t now_ms) {
    if (power == s_power) {
        s_power_updated_ms = now_ms;
        return NULL;
    }
    s_power = power;
    s_power_updated_ms = now_ms;
    cJSON *ev = event("power", now_ms);
    power_fields(ev);
    return ev;
}

static layout_power_t power_from_track(uint8_t track) {
    if (!(track & LOCONET_MASK_TRK_POWER)) return LAYOUT_POWER_OFF;
    if (!(track & LOCONET_MASK_TRK_RUNNING)) return LAYOUT_POWER_ESTOP;
    return LAYOUT_POWER_ON;
}

static bool slot_data_equal(const LocoNetMessageSlotData *a, const LocoNetMessageSlotData *b) {
    /* field by field: the struct has padding, so memcmp could differ on junk bytes */
    return a->slot == b->slot && a->status == b->status && a->address == b->address &&
           a->speed == b->speed && a->dirf == b->dirf && a->track == b->track &&
           a->status2 == b->status2 && a->sound == b->sound && a->throttle_id == b->throttle_id;
}

static cJSON *slot_changed(slot_entry_t *e, const slot_entry_t *before, int64_t now_ms) {
    e->updated_ms = now_ms;
    if (before->known && slot_data_equal(&before->data, &e->data) && before->f9_12 == e->f9_12) {
        return NULL;
    }
    cJSON *ev = event("slot", now_ms);
    slot_fields(ev, e);
    return ev;
}

static void handle_locked(const LocoNetMessageRaw *m, int64_t now_ms, cJSON **events, int *n_events) {
#define EMIT(x) do { cJSON *_e = (x); if (_e) events[(*n_events)++] = _e; } while (0)

    switch ((LocoNetOPCode)m->opcode) {
    case LOCONET_OPC_GPON:  EMIT(set_power(LAYOUT_POWER_ON, now_ms)); break;
    case LOCONET_OPC_GPOFF: EMIT(set_power(LAYOUT_POWER_OFF, now_ms)); break;
    case LOCONET_OPC_IDLE:  EMIT(set_power(LAYOUT_POWER_ESTOP, now_ms)); break;

    case LOCONET_OPC_SL_RD_DATA:
    case LOCONET_OPC_WR_SL_DATA: {
        if (m->size < LOCONET_SLOT_DATA_SIZE || m->data[1] != LOCONET_SLOT_DATA_SIZE) break;
        LocoNetMessageSlotData d = loconet_message_slot_data_deserialize(m);
        if (d.slot > LOCONET_SLOT_MAX) break;   /* fast clock / programmer / system slots */

        slot_entry_t *e = &s_slots[d.slot];
        const slot_entry_t before = *e;
        e->data = d;
        if (!e->known) e->f9_12 = -1;
        e->known = true;
        EMIT(slot_changed(e, &before, now_ms));
        if (m->opcode == LOCONET_OPC_SL_RD_DATA) EMIT(set_power(power_from_track(d.track), now_ms));
        break;
    }

    case LOCONET_OPC_LOCO_SPD:
    case LOCONET_OPC_LOCO_DIRF:
    case LOCONET_OPC_LOCO_SND:
    case LOCONET_OPC_LOCO_F912:
    case LOCONET_OPC_SLOT_STAT1: {
        const uint8_t slot = m->data[1];
        if (slot > LOCONET_SLOT_MAX || !s_slots[slot].known) break;   /* need slot data first */

        slot_entry_t *e = &s_slots[slot];
        const slot_entry_t before = *e;
        switch ((LocoNetOPCode)m->opcode) {
        case LOCONET_OPC_LOCO_SPD:    e->data.speed = loconet_message_loco_speed_deserialize(m).speed; break;
        case LOCONET_OPC_LOCO_DIRF:   e->data.dirf = loconet_message_loco_dirf_deserialize(m).dirf; break;
        case LOCONET_OPC_LOCO_SND:    e->data.sound = loconet_message_loco_sound_deserialize(m).sound; break;
        case LOCONET_OPC_LOCO_F912:   e->f9_12 = m->data[2] & 0x0F; break;
        case LOCONET_OPC_SLOT_STAT1:  e->data.status = loconet_message_slot_status_deserialize(m).status; break;
        default: break;
        }
        EMIT(slot_changed(e, &before, now_ms));
        break;
    }

    case LOCONET_OPC_SW_REQ:
    case LOCONET_OPC_SW_ACK: {
        LocoNetMessageSwitchRequest r = loconet_message_switch_request_deserialize(m);
        switch_entry_t *e = switch_find(r.address, true);
        const bool changed = e->updated_ms < 0 || e->position != r.direction;
        e->position = r.direction;
        e->updated_ms = now_ms;
        if (changed) {
            cJSON *ev = event("switch", now_ms);
            switch_fields(ev, e);
            EMIT(ev);
        }
        break;
    }

    case LOCONET_OPC_SW_REP: {
        LocoNetMessageSwitchReport r = loconet_message_switch_report_deserialize(m);
        if (r.type != LOCONET_SWITCH_REPORT_OUTPUT) break;
        if (r.closed_output_on == r.thrown_output_on) break;   /* neither or both: no position */

        const LocoNetSwitchDirection pos = r.closed_output_on ? LOCONET_SWITCH_DIRECTION_CLOSED
                                                              : LOCONET_SWITCH_DIRECTION_THROWN;
        switch_entry_t *e = switch_find(r.address, true);
        const bool changed = e->updated_ms < 0 || e->position != pos;
        e->position = pos;
        e->updated_ms = now_ms;
        if (changed) {
            cJSON *ev = event("switch", now_ms);
            switch_fields(ev, e);
            EMIT(ev);
        }
        break;
    }

    case LOCONET_OPC_INPUT_REP: {
        LocoNetMessageInputReport r = loconet_message_input_report_deserialize(m);
        const bool occupied = r.state == LOCONET_INPUT_STATE_ON;
        sensor_entry_t *e = sensor_find(r.address, true);
        const bool changed = e->updated_ms < 0 || e->occupied != occupied;
        e->occupied = occupied;
        e->updated_ms = now_ms;
        if (changed) {
            cJSON *ev = event("sensor", now_ms);
            sensor_fields(ev, e);
            EMIT(ev);
        }
        break;
    }

    default:
        break;
    }
#undef EMIT
}

/* ---------- public ---------- */

void layout_state_init(layout_change_cb_t on_change) {
    s_lock = xSemaphoreCreateMutex();
    s_on_change = on_change;
}

void layout_state_handle(const LocoNetMessageRaw *msg, int64_t now_ms) {
    if (msg->size < 2) return;

    cJSON *events[2];
    int n = 0;
    xSemaphoreTake(s_lock, portMAX_DELAY);
    handle_locked(msg, now_ms, events, &n);
    xSemaphoreGive(s_lock);

    for (int i = 0; i < n; i++) {
        char *json = cJSON_PrintUnformatted(events[i]);
        cJSON_Delete(events[i]);
        if (json) {
            if (s_on_change) s_on_change(json, strlen(json));
            free(json);
        }
    }
}

bool layout_state_slot_known(int slot) {
    if (slot < 0 || slot > LOCONET_SLOT_MAX) return false;
    xSemaphoreTake(s_lock, portMAX_DELAY);
    bool known = s_slots[slot].known;
    xSemaphoreGive(s_lock);
    return known;
}

layout_power_t layout_state_power(void) {
    xSemaphoreTake(s_lock, portMAX_DELAY);
    layout_power_t p = s_power;
    xSemaphoreGive(s_lock);
    return p;
}

cJSON *layout_state_power_json(void) {
    cJSON *obj = cJSON_CreateObject();
    xSemaphoreTake(s_lock, portMAX_DELAY);
    power_fields(obj);
    xSemaphoreGive(s_lock);
    return obj;
}

cJSON *layout_state_slots_json(layout_slot_filter_t filter) {
    cJSON *arr = cJSON_CreateArray();
    xSemaphoreTake(s_lock, portMAX_DELAY);
    for (int i = 0; i <= LOCONET_SLOT_MAX; i++) {
        const slot_entry_t *e = &s_slots[i];
        if (!e->known) continue;
        if (filter == LAYOUT_SLOT_FILTER_ACTIVE) {
            LocoNetSlotState st = loconet_slot_state(e->data.status);
            if (st != LOCONET_SLOT_STATE_IN_USE && st != LOCONET_SLOT_STATE_COMMON) continue;
        }
        cJSON *obj = cJSON_CreateObject();
        slot_fields(obj, e);
        cJSON_AddItemToArray(arr, obj);
    }
    xSemaphoreGive(s_lock);
    return arr;
}

cJSON *layout_state_slot_json(int slot) {
    if (slot < 0 || slot > LOCONET_SLOT_MAX) return NULL;
    cJSON *obj = NULL;
    xSemaphoreTake(s_lock, portMAX_DELAY);
    if (s_slots[slot].known) {
        obj = cJSON_CreateObject();
        slot_fields(obj, &s_slots[slot]);
    }
    xSemaphoreGive(s_lock);
    return obj;
}

static int cmp_switch(const void *a, const void *b) {
    return (int)((const switch_entry_t *)a)->address - (int)((const switch_entry_t *)b)->address;
}

static int cmp_sensor(const void *a, const void *b) {
    return (int)((const sensor_entry_t *)a)->address - (int)((const sensor_entry_t *)b)->address;
}

cJSON *layout_state_switches_json(void) {
    static switch_entry_t copy[MAX_SWITCHES];   /* only touched with the lock held */
    cJSON *arr = cJSON_CreateArray();
    xSemaphoreTake(s_lock, portMAX_DELAY);
    int n = 0;
    for (int i = 0; i < MAX_SWITCHES; i++) {
        if (s_switches[i].address) copy[n++] = s_switches[i];
    }
    qsort(copy, n, sizeof(copy[0]), cmp_switch);
    for (int i = 0; i < n; i++) {
        cJSON *obj = cJSON_CreateObject();
        switch_fields(obj, &copy[i]);
        cJSON_AddItemToArray(arr, obj);
    }
    xSemaphoreGive(s_lock);
    return arr;
}

cJSON *layout_state_switch_json(int address) {
    if (address < 1 || address > 2048) return NULL;
    cJSON *obj = NULL;
    xSemaphoreTake(s_lock, portMAX_DELAY);
    const switch_entry_t *e = switch_find(address, false);
    if (e) {
        obj = cJSON_CreateObject();
        switch_fields(obj, e);
    }
    xSemaphoreGive(s_lock);
    return obj;
}

cJSON *layout_state_sensors_json(void) {
    static sensor_entry_t copy[MAX_SENSORS];    /* only touched with the lock held */
    cJSON *arr = cJSON_CreateArray();
    xSemaphoreTake(s_lock, portMAX_DELAY);
    int n = 0;
    for (int i = 0; i < MAX_SENSORS; i++) {
        if (s_sensors[i].address) copy[n++] = s_sensors[i];
    }
    qsort(copy, n, sizeof(copy[0]), cmp_sensor);
    for (int i = 0; i < n; i++) {
        cJSON *obj = cJSON_CreateObject();
        sensor_fields(obj, &copy[i]);
        cJSON_AddItemToArray(arr, obj);
    }
    xSemaphoreGive(s_lock);
    return arr;
}

cJSON *layout_state_sensor_json(int address) {
    if (address < 1 || address > 4096) return NULL;
    cJSON *obj = NULL;
    xSemaphoreTake(s_lock, portMAX_DELAY);
    const sensor_entry_t *e = sensor_find(address, false);
    if (e) {
        obj = cJSON_CreateObject();
        sensor_fields(obj, e);
    }
    xSemaphoreGive(s_lock);
    return obj;
}
