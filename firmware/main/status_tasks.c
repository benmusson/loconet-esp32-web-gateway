/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "status_tasks.h"

#include <string.h>

#include "array_count.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "task_stacks.h"

_Static_assert(TASK_COUNT <= API_TASK_STACK_LIMIT, "the status has room for every task");

void status_read_tasks(ApiStatusSystem *const out) {
    out->tasks_count = 0;
    for (size_t i = 0; i < TASK_COUNT; i++) {
        const TaskHandle_t task = xTaskGetHandle(task_table[i].name);
        if (!task || out->tasks_count >= ARRAY_COUNT(out->tasks)) continue;
        ApiTaskStack *const entry = &out->tasks[out->tasks_count++];
        strlcpy(entry->name, task_table[i].name, sizeof(entry->name));
        entry->min_free_stack = (int64_t)uxTaskGetStackHighWaterMark(task);
    }
}
