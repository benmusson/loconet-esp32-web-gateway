/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "task_stacks.h"

#include <string.h>

#include "ota_update.h"
#include "sdkconfig.h"
#include "web_server.h"

const TaskInfo task_table[TASK_COUNT] = {
    [TASK_GATEWAY] = {.name = "gateway", .stack = 7168},
    [TASK_LIGHTS] = {.name = "lights", .stack = 5120},
    [TASK_LEDS] = {.name = "leds", .stack = 3072},
    [TASK_WEATHER] = {.name = "weather", .stack = TASK_WEATHER_STACK},
    [TASK_HTTPD] = {.name = "httpd", .stack = WEB_SERVER_STACK_SIZE},
    [TASK_OTA_HEALTH] = {.name = OTA_UPDATE_HEALTH_TASK_NAME, .stack = OTA_UPDATE_HEALTH_STACK_SIZE},
    [TASK_MAIN] = {.name = "main", .stack = CONFIG_ESP_MAIN_TASK_STACK_SIZE},
    [TASK_TCPIP] = {.name = "tiT", .stack = CONFIG_LWIP_TCPIP_TASK_STACK_SIZE},
    [TASK_WIFI] = {.name = "wifi", .stack = 0},
    [TASK_ESP_TIMER] = {.name = "esp_timer", .stack = CONFIG_ESP_TIMER_TASK_STACK_SIZE},
    [TASK_SYSTEM_EVENTS] = {.name = "sys_evt", .stack = CONFIG_ESP_SYSTEM_EVENT_TASK_STACK_SIZE},
    [TASK_MDNS] = {.name = "mdns", .stack = CONFIG_MDNS_TASK_STACK_SIZE},
    [TASK_IPC0] = {.name = "ipc0", .stack = CONFIG_ESP_IPC_TASK_STACK_SIZE},
    [TASK_IPC1] = {.name = "ipc1", .stack = CONFIG_ESP_IPC_TASK_STACK_SIZE},
    [TASK_IDLE0] = {.name = "IDLE0", .stack = CONFIG_FREERTOS_IDLE_TASK_STACKSIZE},
    [TASK_IDLE1] = {.name = "IDLE1", .stack = CONFIG_FREERTOS_IDLE_TASK_STACKSIZE},
};

size_t task_stack_size(const char *const name) {
    for (size_t i = 0; i < TASK_COUNT; i++) {
        if (strcmp(task_table[i].name, name) == 0) return task_table[i].stack;
    }
    return 0;
}
