/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdbool.h>

#include "perf_counters.h"

#ifdef ESP_PLATFORM
#include "esp_timer.h"
#else
#include <time.h>
#endif

typedef struct PerfClock {
    uint32_t count;
    uint64_t total_us;
    uint32_t max_us;
} PerfClock;

static PerfClock perf_clocks[PERF_TIMER_COUNT];

const char *const perf_timer_names[PERF_TIMER_COUNT] = {
    [PERF_TIMER_GATEWAY_TICK] = "gateway_tick",
    [PERF_TIMER_LOCONET_MESSAGE] = "loconet_message",
    [PERF_TIMER_HTTP_TRAIN] = "http_train",
    [PERF_TIMER_HTTP_LAYOUT] = "http_layout",
    [PERF_TIMER_HTTP_LIGHTS] = "http_lights",
    [PERF_TIMER_HTTP_VILLAGE] = "http_village",
    [PERF_TIMER_HTTP_SYSTEM] = "http_system",
    [PERF_TIMER_HTTP_ASSETS] = "http_assets",
    [PERF_TIMER_VILLAGE_SAVE] = "village_save",
    [PERF_TIMER_LIGHTS_APPLY] = "lights_apply",
    [PERF_TIMER_EVENT_BROADCAST] = "event_broadcast",
};

int64_t perf_now_us(void) {
#ifdef ESP_PLATFORM
    return esp_timer_get_time();
#else
    struct timespec now;
    timespec_get(&now, TIME_UTC);
    return (int64_t)now.tv_sec * 1000000 + now.tv_nsec / 1000;
#endif
}

void perf_time(const PerfTimer timer, const int64_t started_us) {
    const int64_t took = perf_now_us() - started_us;
    const uint32_t us = took < 0 ? 0 : took > UINT32_MAX ? UINT32_MAX : (uint32_t)took;
    PerfClock *const clock = &perf_clocks[timer];
    __atomic_add_fetch(&clock->count, 1, __ATOMIC_RELAXED);
    __atomic_add_fetch(&clock->total_us, us, __ATOMIC_RELAXED);
    uint32_t longest = __atomic_load_n(&clock->max_us, __ATOMIC_RELAXED);
    while (us > longest
           && !__atomic_compare_exchange_n(&clock->max_us, &longest, us, true, __ATOMIC_RELAXED, __ATOMIC_RELAXED)) {
    }
}

PerfTiming perf_timing(const PerfTimer timer) {
    PerfClock *const clock = &perf_clocks[timer];
    return (PerfTiming){
        .count = __atomic_load_n(&clock->count, __ATOMIC_RELAXED),
        .total_us = __atomic_load_n(&clock->total_us, __ATOMIC_RELAXED),
        .max_us = __atomic_exchange_n(&clock->max_us, 0, __ATOMIC_RELAXED),
    };
}
