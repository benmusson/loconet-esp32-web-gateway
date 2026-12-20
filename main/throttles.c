#include <stdlib.h>
#include <string.h>

#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "esp_mac.h"
#include "esp_timer.h"

#include "throttles.h"

static const char *TAG = "throttles";

#define ACQUIRE_WAIT_MS   (2 * LOCONET_THROTTLE_TIMEOUT_MS + 500)
#define ACQUIRE_POLL_MS   20

typedef struct {
    bool used;                  /* entry allocated to an address */
    LocoNetThrottle t;
} entry_t;

static SemaphoreHandle_t s_lock;
static entry_t s_entries[THROTTLES_MAX];
static throttles_change_cb_t s_on_change;
static LocoNetInterfaceHandle s_loconet;
static uint16_t s_throttle_id;

static int64_t now_ms(void) {
    return esp_timer_get_time() / 1000;
}

uint16_t throttles_id(void) {
    return s_throttle_id;
}

/* ---------- JSON (lock held) ---------- */

static uint8_t api_speed(const LocoNetThrottle *t) {
    const uint8_t raw = t->slot_data.speed;
    return raw <= 1 ? 0 : raw - 1;
}

static cJSON *entry_json(const entry_t *e) {
    const LocoNetThrottle *t = &e->t;
    cJSON *o = cJSON_CreateObject();
    cJSON_AddNumberToObject(o, "address", t->address);
    cJSON_AddStringToObject(o, "state", loconet_throttle_state_to_string(t->state));
    if (t->error != LOCONET_THROTTLE_ERROR_NONE) {
        cJSON_AddStringToObject(o, "error", loconet_throttle_error_to_string(t->error));
    } else {
        cJSON_AddNullToObject(o, "error");
    }
    if (t->state == LOCONET_THROTTLE_IDLE || t->state == LOCONET_THROTTLE_REQUESTING || t->slot == 0) {
        cJSON_AddNullToObject(o, "slot");
    } else {
        cJSON_AddNumberToObject(o, "slot", t->slot);
    }
    cJSON_AddNumberToObject(o, "speed", api_speed(t));
    cJSON_AddBoolToObject(o, "emergency_stop", t->slot_data.speed == 1);
    cJSON_AddStringToObject(o, "direction", (t->slot_data.dirf & LOCONET_MASK_DIRF_DIRECTION) ? "reverse" : "forward");
    cJSON *fn = cJSON_AddArrayToObject(o, "functions");
    for (int f = 0; f <= LOCONET_THROTTLE_MAX_FUNCTION; f++) {
        cJSON_AddItemToArray(fn, cJSON_CreateBool(loconet_throttle_get_function(t, f)));
    }
    cJSON_AddNumberToObject(o, "speed_steps", loconet_slot_speed_steps(t->slot_data.status));
    return o;
}

static char *event_json(const entry_t *e, int64_t ts) {
    cJSON *o = entry_json(e);
    cJSON_AddStringToObject(o, "type", "throttle");
    cJSON_AddNumberToObject(o, "ts", (double)ts);
    char *s = cJSON_PrintUnformatted(o);
    cJSON_Delete(o);
    return s;
}

static void emit(char *json) {
    if (!json) return;
    if (s_on_change) s_on_change(json, strlen(json));
    free(json);
}

/* ---------- lookup (lock held) ---------- */

static entry_t *find(uint16_t address) {
    for (int i = 0; i < THROTTLES_MAX; i++) {
        if (s_entries[i].used && s_entries[i].t.address == address) return &s_entries[i];
    }
    return NULL;
}

static entry_t *allocate(void) {
    for (int i = 0; i < THROTTLES_MAX; i++) {
        if (!s_entries[i].used) return &s_entries[i];
    }
    /* Reuse one that is no longer controlling anything. */
    for (int i = 0; i < THROTTLES_MAX; i++) {
        LocoNetThrottleState st = s_entries[i].t.state;
        if (st == LOCONET_THROTTLE_FAILED || st == LOCONET_THROTTLE_LOST || st == LOCONET_THROTTLE_IDLE) {
            return &s_entries[i];
        }
    }
    return NULL;
}

/* ---------- bridge task hooks ---------- */

void throttles_init(LocoNetInterfaceHandle loconet, throttles_change_cb_t on_change) {
    s_lock = xSemaphoreCreateMutex();
    s_loconet = loconet;
    s_on_change = on_change;

    uint8_t mac[6];
    esp_read_mac(mac, ESP_MAC_WIFI_STA);
    s_throttle_id = ((mac[4] << 8) | mac[5]) & 0x3FFF;
    if (s_throttle_id == 0) s_throttle_id = 1;
    ESP_LOGI(TAG, "Throttle ID %u", s_throttle_id);
}

void throttles_handle_message(const LocoNetMessageRaw *msg, int64_t ts) {
    char *events[THROTTLES_MAX];
    int n = 0;

    xSemaphoreTake(s_lock, portMAX_DELAY);
    for (int i = 0; i < THROTTLES_MAX; i++) {
        entry_t *e = &s_entries[i];
        if (!e->used) continue;
        const uint8_t speed = e->t.slot_data.speed, dirf = e->t.slot_data.dirf, snd = e->t.slot_data.sound;
        const bool changed = loconet_throttle_handle_message(&e->t, msg, ts);
        /* Also report control changes made by other throttles sharing the slot. */
        if (changed || speed != e->t.slot_data.speed || dirf != e->t.slot_data.dirf || snd != e->t.slot_data.sound) {
            events[n++] = event_json(e, ts);
        }
    }
    xSemaphoreGive(s_lock);

    for (int i = 0; i < n; i++) emit(events[i]);
}

void throttles_tick(int64_t ts) {
    char *events[THROTTLES_MAX];
    int n = 0;

    xSemaphoreTake(s_lock, portMAX_DELAY);
    for (int i = 0; i < THROTTLES_MAX; i++) {
        entry_t *e = &s_entries[i];
        if (e->used && loconet_throttle_tick(&e->t, ts)) events[n++] = event_json(e, ts);
    }
    xSemaphoreGive(s_lock);

    for (int i = 0; i < n; i++) emit(events[i]);
}

/* ---------- API ---------- */

throttles_result_t throttles_acquire(uint16_t address, bool steal, cJSON **out,
                                     LocoNetThrottleState *state, LocoNetThrottleError *error) {
    *out = NULL;
    if (address < 1 || address > THROTTLES_ADDRESS_MAX) return THROTTLES_INVALID;

    xSemaphoreTake(s_lock, portMAX_DELAY);
    entry_t *e = find(address);
    if (e && e->t.state == LOCONET_THROTTLE_IN_USE) {
        /* Already ours. */
        *state = e->t.state;
        *error = e->t.error;
        *out = entry_json(e);
        xSemaphoreGive(s_lock);
        return THROTTLES_OK;
    }
    if (!e) e = allocate();
    if (!e) {
        xSemaphoreGive(s_lock);
        return THROTTLES_FULL;
    }

    e->used = true;
    loconet_throttle_init(&e->t, s_loconet, s_throttle_id);
    const int64_t start = now_ms();
    loconet_throttle_acquire(&e->t, address, steal, start);
    char *ev = event_json(e, start);
    xSemaphoreGive(s_lock);
    emit(ev);

    /* The bridge task advances the state machine as replies arrive; wait for an outcome. */
    for (;;) {
        xSemaphoreTake(s_lock, portMAX_DELAY);
        e = find(address);
        const LocoNetThrottleState st = e ? e->t.state : LOCONET_THROTTLE_IDLE;
        const bool done = !e || (st != LOCONET_THROTTLE_REQUESTING && st != LOCONET_THROTTLE_CLAIMING);
        if (done || now_ms() - start > ACQUIRE_WAIT_MS) {
            if (e) {
                *state = e->t.state;
                *error = e->t.error;
                *out = entry_json(e);
            } else {
                *state = LOCONET_THROTTLE_IDLE;
                *error = LOCONET_THROTTLE_ERROR_NONE;
            }
            xSemaphoreGive(s_lock);
            return e ? THROTTLES_OK : THROTTLES_NOT_FOUND;
        }
        xSemaphoreGive(s_lock);
        vTaskDelay(pdMS_TO_TICKS(ACQUIRE_POLL_MS));
    }
}

throttles_result_t throttles_update(uint16_t address, const throttle_update_t *u, cJSON **out) {
    *out = NULL;
    if (u->has_speed && u->speed > THROTTLES_SPEED_MAX) return THROTTLES_INVALID;
    if (u->functions_mask >> (LOCONET_THROTTLE_MAX_FUNCTION + 1)) return THROTTLES_INVALID;

    xSemaphoreTake(s_lock, portMAX_DELAY);
    entry_t *e = find(address);
    if (!e) {
        xSemaphoreGive(s_lock);
        return THROTTLES_NOT_FOUND;
    }
    if (e->t.state != LOCONET_THROTTLE_IN_USE) {
        *out = entry_json(e);
        xSemaphoreGive(s_lock);
        return THROTTLES_NOT_IN_USE;
    }

    const int64_t ts = now_ms();
    LocoNetSendStatus st = LOCONET_SEND_OK;

    /* Direction before speed, so a reverse-and-go request moves the right way. */
    if (u->has_direction && st == LOCONET_SEND_OK) {
        const bool currently_reverse = e->t.slot_data.dirf & LOCONET_MASK_DIRF_DIRECTION;
        if (currently_reverse != u->reverse) st = loconet_throttle_set_direction(&e->t, u->reverse, ts);
    }
    if (st == LOCONET_SEND_OK && u->emergency_stop) {
        st = loconet_throttle_set_speed(&e->t, 1, ts);
    } else if (st == LOCONET_SEND_OK && u->has_speed) {
        st = loconet_throttle_set_speed(&e->t, u->speed == 0 ? 0 : u->speed + 1, ts);
    }
    for (int f = 0; f <= LOCONET_THROTTLE_MAX_FUNCTION && st == LOCONET_SEND_OK; f++) {
        if (!(u->functions_mask & (1UL << f))) continue;
        const bool on = u->functions_on & (1UL << f);
        if (loconet_throttle_get_function(&e->t, f) != on) st = loconet_throttle_set_function(&e->t, f, on, ts);
    }

    *out = entry_json(e);
    char *ev = event_json(e, ts);
    xSemaphoreGive(s_lock);
    emit(ev);

    return st == LOCONET_SEND_OK ? THROTTLES_OK : THROTTLES_SEND_FAILED;
}

throttles_result_t throttles_release(uint16_t address) {
    xSemaphoreTake(s_lock, portMAX_DELAY);
    entry_t *e = find(address);
    if (!e) {
        xSemaphoreGive(s_lock);
        return THROTTLES_NOT_FOUND;
    }
    const int64_t ts = now_ms();
    LocoNetSendStatus st = loconet_throttle_release(&e->t, ts);
    char *ev = event_json(e, ts);   /* state "idle" */
    e->used = false;
    xSemaphoreGive(s_lock);
    emit(ev);

    return st == LOCONET_SEND_OK ? THROTTLES_OK : THROTTLES_SEND_FAILED;
}

cJSON *throttles_list_json(void) {
    cJSON *arr = cJSON_CreateArray();
    xSemaphoreTake(s_lock, portMAX_DELAY);
    for (int i = 0; i < THROTTLES_MAX; i++) {
        if (s_entries[i].used) cJSON_AddItemToArray(arr, entry_json(&s_entries[i]));
    }
    xSemaphoreGive(s_lock);
    return arr;
}

cJSON *throttles_get_json(uint16_t address) {
    xSemaphoreTake(s_lock, portMAX_DELAY);
    entry_t *e = find(address);
    cJSON *o = e ? entry_json(e) : NULL;
    xSemaphoreGive(s_lock);
    return o;
}
