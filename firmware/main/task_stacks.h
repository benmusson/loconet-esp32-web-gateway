/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TASK_STACKS_H
#define TASK_STACKS_H

#include <stddef.h>

/** @brief Every task the status and performance pages report, the gateway's own first. */
typedef enum TaskId {
    TASK_GATEWAY = 0,
    TASK_LIGHTS,
    TASK_LEDS,
    TASK_WEATHER,
    TASK_HTTPD,
    TASK_OTA_HEALTH,
    TASK_MAIN,
    TASK_TCPIP,
    TASK_WIFI,
    TASK_ESP_TIMER,
    TASK_SYSTEM_EVENTS,
    TASK_MDNS,
    TASK_IPC0,
    TASK_IPC1,
    TASK_IDLE0,
    TASK_IDLE1,
    TASK_COUNT,
} TaskId;

/** @brief The weather task's stack, which is static, so its size is known when the gateway is built. */
#define TASK_WEATHER_STACK 4096

/** @brief A task's name, as xTaskCreate is given it, and its stack in bytes; 0 when ESP-IDF doesn't say. */
typedef struct TaskInfo {
    const char *name;
    size_t stack;
} TaskInfo;

/** @brief The one list of tasks: what the gateway creates its own with, and what the status pages look for. */
extern const TaskInfo task_table[TASK_COUNT];

/** @brief The stack a task was given, by its name; 0 when unknown. */
size_t task_stack_size(const char *name);

#endif
