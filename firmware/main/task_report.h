/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TASK_REPORT_H
#define TASK_REPORT_H

#include "api_types.h"

/** @brief The gateway's known tasks that are running, in the task table's order, each with its least free stack. */
void task_report_status(ApiStatusSystem *out);

/**
 * @brief Every running task with its core, stack and run time, read into the web server's scratch area. Only the web
 *        server's task may call it.
 */
void task_report_performance(ApiPerformance *out);

#endif
