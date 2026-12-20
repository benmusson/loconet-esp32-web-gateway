#pragma once

#include <stdbool.h>
#include <stdint.h>

#include "cJSON.h"
#include "loconet.h"
#include "loconet_throttle.h"

/*
 * Throttles the gateway holds on behalf of API clients, keyed by loco address.
 *
 * API speed scale: 0 = stop, 1..126 = speed steps (LocoNet speed byte minus one);
 * emergency stop is separate. Functions F0..F28.
 */

#define THROTTLES_MAX           8
#define THROTTLES_SPEED_MAX     126
#define THROTTLES_ADDRESS_MAX   9999

typedef void (*throttles_change_cb_t)(const char *json, size_t len);

typedef enum {
    THROTTLES_OK = 0,
    THROTTLES_NOT_FOUND,        /* no throttle for that address */
    THROTTLES_NOT_IN_USE,       /* throttle exists but isn't controlling the loco (lost/failed) */
    THROTTLES_FULL,             /* all throttle slots busy */
    THROTTLES_INVALID,          /* bad argument */
    THROTTLES_SEND_FAILED,      /* LocoNet send failed */
} throttles_result_t;

/* Changes requested by PATCH. Fields with has_* false are left alone. */
typedef struct {
    bool has_speed;
    uint8_t speed;              /* 0..126 */
    bool emergency_stop;
    bool has_direction;
    bool reverse;
    uint32_t functions_mask;    /* bit n = Fn is set in this request */
    uint32_t functions_on;      /* bit n = Fn on */
} throttle_update_t;

void throttles_init(LocoNetInterfaceHandle loconet, throttles_change_cb_t on_change);

/* Called by the bridge task. */
void throttles_handle_message(const LocoNetMessageRaw *msg, int64_t now_ms);
void throttles_tick(int64_t now_ms);

/* Acquire a loco; blocks until it is in use, fails, or times out.
 * On return, out holds the throttle's JSON (caller frees); state and error describe the outcome. */
throttles_result_t throttles_acquire(uint16_t address, bool steal, cJSON **out,
                                     LocoNetThrottleState *state, LocoNetThrottleError *error);

throttles_result_t throttles_update(uint16_t address, const throttle_update_t *update, cJSON **out);
throttles_result_t throttles_release(uint16_t address);

cJSON *throttles_list_json(void);
cJSON *throttles_get_json(uint16_t address);    /* NULL if not found */

uint16_t throttles_id(void);
