/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "status_tasks.h"

#include <string.h>

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

static const char *const status_task_names[] = {
    "gateway",
    "httpd",
    "lights",
    "leds",
    "weather",
    "ota_health",
    "tiT",
    "wifi",
    "esp_timer",
    "sys_evt",
    "mdns",
    "ipc0",
    "ipc1",
    "IDLE0",
    "IDLE1",
};

void status_read_tasks(ApiStatusSystem *const out) {
    out->tasks_count = 0;
    for (size_t i = 0; i < sizeof(status_task_names) / sizeof(status_task_names[0]); i++) {
        const TaskHandle_t task = xTaskGetHandle(status_task_names[i]);
        if (!task || out->tasks_count >= sizeof(out->tasks) / sizeof(out->tasks[0])) continue;
        ApiTaskStack *const entry = &out->tasks[out->tasks_count++];
        strlcpy(entry->name, status_task_names[i], sizeof(entry->name));
        entry->min_free_stack = (int64_t)uxTaskGetStackHighWaterMark(task);
    }
}
