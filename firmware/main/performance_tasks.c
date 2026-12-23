/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "array_count.h"
#include "performance.h"

#include <string.h>

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "perf_counters.h"
#include "task_stacks.h"

#define PERFORMANCE_TASK_LIMIT 24

static int64_t performance_core(const TaskHandle_t task) {
    const BaseType_t core = xTaskGetCoreID(task);
    return core == tskNO_AFFINITY ? -1 : (int64_t)core;
}

void performance_read_tasks(ApiPerformance *const out) {
    out->tasks_count = 0;
    TaskStatus_t *const tasks = perf_calloc(PERF_TAG_SYSTEM, PERFORMANCE_TASK_LIMIT, sizeof(TaskStatus_t));
    if (!tasks) return;
    const UBaseType_t count = uxTaskGetSystemState(tasks, PERFORMANCE_TASK_LIMIT, NULL);
    const size_t limit = ARRAY_COUNT(out->tasks);
    for (UBaseType_t i = 0; i < count && out->tasks_count < limit; i++) {
        ApiTaskRun *const task = &out->tasks[out->tasks_count++];
        *task = (ApiTaskRun){
            .core = performance_core(tasks[i].xHandle),
            .stack_size = (int64_t)task_stack_size(tasks[i].pcTaskName),
            .min_free_stack = (int64_t)tasks[i].usStackHighWaterMark,
            .run_time_us = (int64_t)tasks[i].ulRunTimeCounter,
        };
        strlcpy(task->name, tasks[i].pcTaskName, sizeof(task->name));
    }
    perf_free(tasks);
}
