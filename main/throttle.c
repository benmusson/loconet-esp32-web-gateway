/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "throttle.h"

#include <stddef.h>

#include "loco_functions.h"
#include "throttle_send.h"

void throttle_table_init(ThrottleTable *const table, const uint16_t throttle_id) {
    *table = (ThrottleTable){.throttle_id = throttle_id};
}

Throttle *throttle_find(ThrottleTable *const table, const uint16_t address) {
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        Throttle *const throttle = &table->throttles[i];
        if (throttle->active && throttle->address == address) return throttle;
    }
    return NULL;
}

static Throttle *throttle_free_entry(ThrottleTable *const table) {
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        if (!table->throttles[i].active) return &table->throttles[i];
    }
    return NULL;
}

bool throttle_acquiring(const Throttle *const throttle) {
    return throttle->state == THROTTLE_REQUESTING || throttle->state == THROTTLE_CLAIMING;
}

static void throttle_start(
    Throttle *const throttle,
    const uint16_t address,
    const bool steal,
    const int64_t now_ms,
    ThrottleOutbox *const outbox
) {
    *throttle = (Throttle){
        .active = true,
        .address = address,
        .steal = steal,
        .state = THROTTLE_REQUESTING,
        .error = THROTTLE_ERROR_NONE,
        .step = THROTTLE_STEP_FIND_SLOT,
        .direction = LOCONET_DIRECTION_FORWARD,
        .slot = {.status = {.speed_steps = LOCONET_SPEED_STEPS_128}},
        .deadline_ms = now_ms + THROTTLE_STEP_TIMEOUT_MS,
    };
    throttle_send_loco_address(address, outbox);
}

ThrottleAcquireResult throttle_acquire(
    ThrottleTable *const table,
    const uint16_t address,
    const bool steal,
    const int64_t now_ms,
    ThrottleOutbox *const outbox,
    Throttle **const out
) {
    Throttle *const existing = throttle_find(table, address);
    if (existing && (throttle_acquiring(existing) || existing->state == THROTTLE_IN_USE)) {
        *out = existing;
        return THROTTLE_ACQUIRE_HELD;
    }
    Throttle *const throttle = existing ? existing : throttle_free_entry(table);
    if (!throttle) return THROTTLE_ACQUIRE_FULL;
    throttle_start(throttle, address, steal, now_ms, outbox);
    *out = throttle;
    return THROTTLE_ACQUIRE_STARTED;
}

static bool throttle_needs_dcc(const ThrottleDrive *const drive) {
    return (drive->function_mask & ~LOCO_FUNCTIONS_F0_F8) != 0;
}

static void throttle_set_speed(Throttle *const throttle, const ThrottleDrive *const drive) {
    if (drive->emergency_stop) {
        throttle->emergency_stop = true;
        throttle->speed = 0;
    } else if (drive->set_speed) {
        throttle->emergency_stop = false;
        throttle->speed = drive->speed;
    }
}

ThrottleDriveResult throttle_drive(
    Throttle *const throttle,
    const ThrottleDrive *const drive,
    ThrottleOutbox *const outbox
) {
    if (throttle->state != THROTTLE_IN_USE) return THROTTLE_DRIVE_NOT_IN_USE;
    if (throttle->address == 0 && throttle_needs_dcc(drive)) return THROTTLE_DRIVE_NO_DCC_ADDRESS;
    const uint32_t functions = loco_functions_replace(throttle->functions, drive->function_mask, drive->functions);
    const uint32_t changed = functions ^ throttle->functions;
    const bool direction_changed = drive->set_direction && drive->direction != throttle->direction;
    throttle->functions = functions;
    if (drive->set_direction) throttle->direction = drive->direction;
    if (direction_changed || (changed & LOCO_FUNCTIONS_F0_F4)) throttle_send_dirf(throttle, outbox);
    throttle_set_speed(throttle, drive);
    if (drive->emergency_stop || drive->set_speed) throttle_send_current_speed(throttle, outbox);
    throttle_send_function_groups(throttle, changed, outbox);
    return THROTTLE_DRIVE_SENT;
}

static bool throttle_holds_slot(const Throttle *const throttle) {
    return throttle->state == THROTTLE_IN_USE
        || (throttle->state == THROTTLE_CLAIMING && throttle->step == THROTTLE_STEP_WRITE_ID);
}

void throttle_release(Throttle *const throttle, ThrottleOutbox *const outbox) {
    if (throttle_holds_slot(throttle)) {
        throttle_send_speed(throttle, LOCONET_SPEED_STOP, outbox);
        throttle_send_common(throttle, outbox);
    }
    throttle->active = false;
    throttle->state = THROTTLE_RELEASED;
    throttle->step = THROTTLE_STEP_NONE;
}
