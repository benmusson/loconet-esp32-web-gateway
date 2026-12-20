/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "device.h"

#include <stddef.h>

#include "esp_system.h"
#include "esp_timer.h"

typedef struct DeviceResetReason {
    esp_reset_reason_t reason;
    const char *name;
} DeviceResetReason;

static const DeviceResetReason device_reset_reasons[] = {
    {ESP_RST_POWERON, "power_on"},
    {ESP_RST_EXT, "external"},
    {ESP_RST_SW, "software"},
    {ESP_RST_PANIC, "panic"},
    {ESP_RST_INT_WDT, "interrupt_watchdog"},
    {ESP_RST_TASK_WDT, "task_watchdog"},
    {ESP_RST_WDT, "watchdog"},
    {ESP_RST_DEEPSLEEP, "deep_sleep"},
    {ESP_RST_BROWNOUT, "brownout"},
};

static void device_restart(void *const argument) {
    (void)argument;
    esp_restart();
}

void device_restart_after(const uint32_t delay_ms) {
    static esp_timer_handle_t timer;
    if (!timer) {
        const esp_timer_create_args_t args = {.callback = device_restart, .name = "device_restart"};
        if (esp_timer_create(&args, &timer) != ESP_OK) {
            esp_restart();
        }
    }
    esp_timer_stop(timer);
    esp_timer_start_once(timer, (uint64_t)delay_ms * 1000);
}

const char *device_reset_reason(void) {
    const esp_reset_reason_t reason = esp_reset_reason();
    for (size_t i = 0; i < sizeof(device_reset_reasons) / sizeof(device_reset_reasons[0]); i++) {
        if (device_reset_reasons[i].reason == reason) {
            return device_reset_reasons[i].name;
        }
    }
    return "unknown";
}

int64_t device_uptime_ms(void) {
    return esp_timer_get_time() / 1000;
}
