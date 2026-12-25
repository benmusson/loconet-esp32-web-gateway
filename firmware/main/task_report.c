/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "task_report.h"

#include <string.h>

#include "array_count.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "task_stacks.h"
#include "web_server.h"

#define TASK_REPORT_LIMIT 24

_Static_assert(TASK_COUNT <= API_TASK_STACK_LIMIT, "the status has room for every task");

static int64_t task_report_core(const TaskHandle_t task) {
    const BaseType_t core = xTaskGetCoreID(task);
    return core == tskNO_AFFINITY ? -1 : (int64_t)core;
}

void task_report_status(ApiStatusSystem *const out) {
    out->tasks_count = 0;
    for (size_t i = 0; i < TASK_COUNT; i++) {
        const TaskHandle_t task = xTaskGetHandle(task_table[i].name);
        if (!task || out->tasks_count >= ARRAY_COUNT(out->tasks)) continue;
        ApiTaskStack *const entry = &out->tasks[out->tasks_count++];
        strlcpy(entry->name, task_table[i].name, sizeof(entry->name));
        entry->min_free_stack = (int64_t)uxTaskGetStackHighWaterMark(task);
    }
}

static void task_report_run(const TaskStatus_t *const status, ApiTaskRun *const out) {
    *out = (ApiTaskRun){
        .core = task_report_core(status->xHandle),
        .stack_size = (int64_t)task_stack_size(status->pcTaskName),
        .min_free_stack = (int64_t)status->usStackHighWaterMark,
        .run_time_us = (int64_t)status->ulRunTimeCounter,
    };
    strlcpy(out->name, status->pcTaskName, sizeof(out->name));
}

void task_report_performance(ApiPerformance *const out) {
    out->tasks_count = 0;
    TaskStatus_t *const tasks = web_server_scratch(TASK_REPORT_LIMIT * sizeof(TaskStatus_t));
    if (!tasks) return;
    const UBaseType_t count = uxTaskGetSystemState(tasks, TASK_REPORT_LIMIT, NULL);
    for (UBaseType_t i = 0; i < count && out->tasks_count < ARRAY_COUNT(out->tasks); i++) {
        task_report_run(&tasks[i], &out->tasks[out->tasks_count++]);
    }
}
