/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_reply.h"
#include "api_routes.h"
#include "esp_timer.h"
#include "web_server.h"
#include "performance.h"
#include "task_report.h"

esp_err_t api_get_performance(httpd_req_t *const req) {
    ApiPerformance *const performance = web_server_scratch(sizeof(ApiPerformance));
    if (!performance) return api_reply_no_memory(req);
    memset(performance, 0, sizeof(*performance));
    performance->uptime_us = esp_timer_get_time();
    performance_read_heap(performance);
    performance_read_holders(performance);
    task_report_performance(performance);
    performance_read_timings(performance);
    performance_read_flash(performance);
    return api_get_performance_ok(req, performance);
}
