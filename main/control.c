/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "control.h"

#include "gateway.h"
#include "gateway_train.h"
#include "network_time.h"
#include "train_store.h"

static ControlResult control_from_send(const LocoNetSendResult result) {
    switch (result) {
    case LOCONET_SEND_QUEUED:
        return CONTROL_OK;
    case LOCONET_SEND_QUEUE_FULL:
        return CONTROL_QUEUE_FULL;
    default:
        return CONTROL_INTERNAL;
    }
}

static bool control_encode_power(const LayoutPowerState state, LocoNetMessageRaw *const message) {
    switch (state) {
    case LAYOUT_POWER_ON:
        return loconet_message_power_on_encode(message);
    case LAYOUT_POWER_OFF:
        return loconet_message_power_off_encode(message);
    case LAYOUT_POWER_EMERGENCY_STOP:
        return loconet_message_idle_encode(message);
    default:
        return false;
    }
}

ControlResult control_set_power(const LayoutPowerState state, LayoutPower *const out) {
    LocoNetMessageRaw message;
    if (!control_encode_power(state, &message)) return CONTROL_BAD_REQUEST;
    const ControlResult result = control_from_send(gateway_send(&message));
    *out = gateway_lock()->layout.power;
    gateway_unlock();
    return result;
}

static ControlResult control_switch_on(
    GatewayState *const state,
    const uint16_t address,
    const LocoNetSwitchDirection direction
) {
    if (state->pulse_count == GATEWAY_PULSE_CAPACITY) return CONTROL_QUEUE_FULL;
    const LocoNetMessageSwitchRequest request = {
        .address = address,
        .direction = direction,
        .output = LOCONET_SWITCH_OUTPUT_ON,
    };
    LocoNetMessageRaw message;
    if (!loconet_message_switch_request_encode(&request, &message)) return CONTROL_BAD_REQUEST;
    const ControlResult result = control_from_send(gateway_send(&message));
    if (result != CONTROL_OK) return result;
    state->pulses[state->pulse_count++] = (SwitchPulse){
        .address = address,
        .direction = direction,
        .due_ms = gateway_now_ms() + GATEWAY_SWITCH_PULSE_MS,
    };
    return CONTROL_OK;
}

ControlResult control_set_switch(const uint16_t address, const LocoNetSwitchDirection direction) {
    GatewayState *const state = gateway_lock();
    const ControlResult result = control_switch_on(state, address, direction);
    gateway_unlock();
    return result;
}

ControlResult control_scan_slots(uint8_t *const count) {
    GatewayState *const state = gateway_lock();
    const bool running = state->scan.next != 0;
    if (!running) state->scan = (SlotScan){.next = LAYOUT_SLOT_FIRST, .due_ms = gateway_now_ms()};
    gateway_unlock();
    *count = LAYOUT_SLOT_LAST - LAYOUT_SLOT_FIRST + 1;
    return running ? CONTROL_CONFLICT : CONTROL_OK;
}

static ControlResult control_acquire_locked(
    GatewayState *const state,
    const uint16_t address,
    const bool steal,
    Throttle *const out
) {
    ThrottleOutbox outbox = {.count = 0};
    Throttle *throttle;
    const ThrottleAcquireResult acquired =
        throttle_acquire(&state->throttles, address, steal, gateway_now_ms(), &outbox, &throttle);
    if (acquired == THROTTLE_ACQUIRE_FULL) return CONTROL_THROTTLES_FULL;
    *out = *throttle;
    if (acquired == THROTTLE_ACQUIRE_HELD) return CONTROL_UNCHANGED;
    const ControlResult sent = control_from_send(gateway_send_outbox(&outbox));
    if (sent != CONTROL_OK) {
        throttle_release(throttle, &outbox);
        return sent;
    }
    gateway_emit_throttle(throttle);
    return CONTROL_OK;
}

ControlResult control_acquire_throttle(const uint16_t address, const bool steal, Throttle *const out) {
    if (address > THROTTLE_ADDRESS_MAX) return CONTROL_BAD_REQUEST;
    GatewayState *const state = gateway_lock();
    const ControlResult result = control_acquire_locked(state, address, steal, out);
    gateway_unlock();
    return result;
}

static ControlResult control_from_drive(const ThrottleDriveResult result) {
    switch (result) {
    case THROTTLE_DRIVE_SENT:
        return CONTROL_OK;
    case THROTTLE_DRIVE_NOT_IN_USE:
        return CONTROL_CONFLICT;
    default:
        return CONTROL_BAD_REQUEST;
    }
}

static ControlResult control_drive_locked(
    GatewayState *const state,
    const uint16_t address,
    const ThrottleDrive *const drive,
    Throttle *const out
) {
    Throttle *const throttle = throttle_find(&state->throttles, address);
    if (!throttle) return CONTROL_NOT_FOUND;
    ThrottleOutbox outbox = {.count = 0};
    const ControlResult driven = control_from_drive(throttle_drive(throttle, drive, &outbox));
    if (driven != CONTROL_OK) return driven;
    const ControlResult sent = control_from_send(gateway_send_outbox(&outbox));
    *out = *throttle;
    gateway_emit_throttle(throttle);
    return sent;
}

ControlResult control_drive_throttle(const uint16_t address, const ThrottleDrive *const drive, Throttle *const out) {
    GatewayState *const state = gateway_lock();
    const ControlResult result = control_drive_locked(state, address, drive, out);
    gateway_unlock();
    return result;
}

static ControlResult control_release_locked(GatewayState *const state, const uint16_t address) {
    Throttle *const throttle = throttle_find(&state->throttles, address);
    if (!throttle) return CONTROL_NOT_FOUND;
    ThrottleOutbox outbox = {.count = 0};
    throttle_release(throttle, &outbox);
    gateway_send_outbox(&outbox);
    gateway_emit_throttle(throttle);
    return CONTROL_OK;
}

ControlResult control_release_throttle(const uint16_t address) {
    GatewayState *const state = gateway_lock();
    const ControlResult result = control_release_locked(state, address);
    gateway_unlock();
    return result;
}

typedef TrainOutput (*ControlTrainAction)(Train *train, const void *argument);

static ControlResult control_train(const ControlTrainAction action, const void *const argument, Train *const out) {
    GatewayState *const state = gateway_lock();
    gateway_train_apply(state, action(&state->train, argument));
    *out = state->train;
    gateway_unlock();
    return CONTROL_OK;
}

static TrainOutput control_train_start(Train *const train, const void *const argument) {
    (void)argument;
    return train_start(train);
}

static TrainOutput control_train_stop(Train *const train, const void *const argument) {
    (void)argument;
    return train_stop(train);
}

static TrainOutput control_train_drive(Train *const train, const void *const argument) {
    return train_drive(train, argument);
}

ControlResult control_start_train(Train *const out) {
    return control_train(control_train_start, NULL, out);
}

static TrainOutput control_train_finish(Train *const train, const void *const argument) {
    (void)argument;
    return train_finish(train, true, gateway_now_ms());
}

ControlResult control_finish_train(Train *const out) {
    return control_train(control_train_finish, NULL, out);
}

ControlResult control_stop_train(Train *const out) {
    return control_train(control_train_stop, NULL, out);
}

ControlResult control_drive_train(const TrainDriveRequest *const request, Train *const out) {
    return control_train(control_train_drive, request, out);
}

ControlResult control_configure_train(const TrainConfig *const config) {
    if (!train_config_valid(config)) return CONTROL_BAD_REQUEST;
    if (train_store_save(config) != ESP_OK) return CONTROL_INTERNAL;
    network_time_set_zone(config->hours.time_zone);
    GatewayState *const state = gateway_lock();
    gateway_train_apply(state, train_configure(&state->train, config));
    state->train_saved = true;
    gateway_unlock();
    return CONTROL_OK;
}
