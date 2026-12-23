/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_reply.h"
#include "api_routes.h"
#include "esp_timer.h"
#include "perf_counters.h"
#include "performance.h"

esp_err_t api_get_performance(httpd_req_t *const req) {
    ApiPerformance *const performance = perf_calloc(PERF_TAG_SYSTEM, 1, sizeof(ApiPerformance));
    if (!performance) return api_reply_no_memory(req);
    performance->uptime_us = esp_timer_get_time();
    performance_read_heap(performance);
    performance_read_holders(performance);
    performance_read_tasks(performance);
    performance_read_timings(performance);
    performance_read_flash(performance);
    const esp_err_t result = api_get_performance_ok(req, performance);
    perf_free(performance);
    return result;
}
