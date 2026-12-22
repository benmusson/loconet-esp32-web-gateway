/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway_train.h"

#include "api_map_train.h"
#include "device.h"
#include "gateway.h"
#include "network_time.h"
#include "train_clock.h"

#define GATEWAY_TRAIN_ALL_FUNCTIONS ((1u << THROTTLE_FUNCTION_COUNT) - 1)
#define GATEWAY_TRAIN_SUNDAY_FROM_MONDAY 6

static TrainLink gateway_train_link(GatewayState *const state) {
    const Throttle *const throttle = throttle_find(&state->throttles, state->train.config.train.address);
    const bool power_off = state->layout.power.state == LAYOUT_POWER_OFF;
    if (!throttle) return (TrainLink){.power_off = power_off};
    return (TrainLink){
        .held = throttle->state == THROTTLE_IN_USE,
        .acquiring = throttle_acquiring(throttle),
        .failed = throttle->state == THROTTLE_FAILED || throttle->state == THROTTLE_LOST,
        .power_off = power_off,
    };
}

static int gateway_train_minute(void) {
    struct tm local;
    if (!network_time_local(&local)) return TRAIN_MINUTE_UNKNOWN;
    const int day = (local.tm_wday + GATEWAY_TRAIN_SUNDAY_FROM_MONDAY) % TRAIN_DAYS_PER_WEEK;
    return train_clock_week_minute(day, local.tm_hour * TRAIN_MINUTES_PER_HOUR + local.tm_min);
}

static void gateway_train_acquire(GatewayState *const state, const int64_t now_ms) {
    ThrottleOutbox outbox = {.count = 0};
    Throttle *throttle;
    const uint16_t address = state->train.config.train.address;
    const ThrottleAcquireResult result = throttle_acquire(&state->throttles, address, true, now_ms, &outbox, &throttle);
    if (result == THROTTLE_ACQUIRE_FULL) return;
    gateway_send_outbox(&outbox);
    gateway_emit_throttle(throttle);
}

static void gateway_train_drive(GatewayState *const state, const TrainOutput *const output) {
    Throttle *const throttle = throttle_find(&state->throttles, state->train.config.train.address);
    if (!throttle) return;
    const ThrottleDrive drive = {
        .set_speed = true,
        .speed = output->speed,
        .set_direction = true,
        .direction = output->direction,
        .function_mask = GATEWAY_TRAIN_ALL_FUNCTIONS,
        .functions = output->functions,
    };
    ThrottleOutbox outbox = {.count = 0};
    if (throttle_drive(throttle, &drive, &outbox) != THROTTLE_DRIVE_SENT) return;
    gateway_send_outbox(&outbox);
    gateway_emit_throttle(throttle);
}

void gateway_train_apply(GatewayState *const state, const TrainOutput output) {
    const int64_t now_ms = device_uptime_ms();
    if (output.acquire) gateway_train_acquire(state, now_ms);
    if (output.drive) gateway_train_drive(state, &output);
    if (!output.changed) return;
    ApiEvent *const event = gateway_event_new(API_EVENT_TRAIN);
    if (event) api_map_train_status(&state->train, now_ms, &event->as.train.train);
    gateway_emit_new(event);
}

void gateway_train_sensors(GatewayState *const state, const LayoutChanges *const changes, const int64_t now_ms) {
    for (uint8_t i = 0; i < changes->count; i++) {
        const LayoutChange *const change = &changes->items[i];
        if (change->kind != LAYOUT_CHANGE_SENSOR) continue;
        const uint16_t address = change->sensor->address;
        const bool on = change->sensor->state == LOCONET_INPUT_STATE_ON;
        gateway_train_apply(state, train_learn_report(&state->train, &state->learn, address, on, now_ms));
        gateway_train_apply(state, train_sensor(&state->train, address, on, now_ms));
    }
}

void gateway_train_tick(GatewayState *const state, const int64_t now_ms) {
    const TrainLink link = gateway_train_link(state);
    gateway_train_apply(state, train_learn_tick(&state->train, &state->learn, now_ms));
    gateway_train_apply(state, train_tick(&state->train, now_ms, gateway_train_minute(), link));
}
