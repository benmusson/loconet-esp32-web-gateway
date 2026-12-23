/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "task_stacks.h"

#include <string.h>

#include "ota_update.h"
#include "sdkconfig.h"
#include "web_server.h"

typedef struct TaskStack {
    const char *name;
    size_t size;
} TaskStack;

static const TaskStack task_stacks[] = {
    {"gateway", TASK_STACK_GATEWAY},
    {"lights", TASK_STACK_LIGHTS},
    {"leds", TASK_STACK_LEDS},
    {"weather", TASK_STACK_WEATHER},
    {"httpd", WEB_SERVER_STACK_SIZE},
    {"ota_health", OTA_UPDATE_HEALTH_STACK_SIZE},
    {"main", CONFIG_ESP_MAIN_TASK_STACK_SIZE},
    {"tiT", CONFIG_LWIP_TCPIP_TASK_STACK_SIZE},
    {"esp_timer", CONFIG_ESP_TIMER_TASK_STACK_SIZE},
    {"sys_evt", CONFIG_ESP_SYSTEM_EVENT_TASK_STACK_SIZE},
    {"mdns", CONFIG_MDNS_TASK_STACK_SIZE},
    {"ipc0", CONFIG_ESP_IPC_TASK_STACK_SIZE},
    {"ipc1", CONFIG_ESP_IPC_TASK_STACK_SIZE},
    {"IDLE0", CONFIG_FREERTOS_IDLE_TASK_STACKSIZE},
    {"IDLE1", CONFIG_FREERTOS_IDLE_TASK_STACKSIZE},
};

size_t task_stack_size(const char *const name) {
    for (size_t i = 0; i < sizeof(task_stacks) / sizeof(task_stacks[0]); i++) {
        if (strcmp(task_stacks[i].name, name) == 0) return task_stacks[i].size;
    }
    return 0;
}
