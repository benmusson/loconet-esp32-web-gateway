/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "array_count.h"
#include "performance.h"

#include <string.h>

#include "esp_heap_caps.h"
#include "perf_counters.h"
#include "web_server.h"

typedef struct PerformanceRegion {
    ApiHeapRegionName name;
    uint32_t caps;
} PerformanceRegion;

static const PerformanceRegion performance_regions[] = {
    {API_HEAP_REGION_NAME_INTERNAL, MALLOC_CAP_INTERNAL | MALLOC_CAP_8BIT},
    {API_HEAP_REGION_NAME_DMA, MALLOC_CAP_DMA},
    {API_HEAP_REGION_NAME_EXEC, MALLOC_CAP_EXEC},
};

void performance_read_heap(ApiPerformance *const out) {
    out->heap_count = 0;
    for (size_t i = 0; i < ARRAY_COUNT(performance_regions); i++) {
        multi_heap_info_t info;
        heap_caps_get_info(&info, performance_regions[i].caps);
        out->heap[out->heap_count++] = (ApiHeapRegion){
            .name = performance_regions[i].name,
            .total = (int64_t)heap_caps_get_total_size(performance_regions[i].caps),
            .free = (int64_t)info.total_free_bytes,
            .min_free = (int64_t)info.minimum_free_bytes,
            .largest_block = (int64_t)info.largest_free_block,
        };
    }
}

void performance_read_holders(ApiPerformance *const out) {
    out->holders_count = 0;
    for (size_t i = 0; i < PERF_TAG_COUNT; i++) {
        const PerfHeld held = perf_held((PerfTag)i);
        ApiHeapHolder *const holder = &out->holders[out->holders_count++];
        *holder = (ApiHeapHolder){.current = (int64_t)held.current, .peak = (int64_t)held.peak};
        strlcpy(holder->tag, perf_tag_names[i], sizeof(holder->tag));
    }
    out->holder_overhead = (int64_t)perf_overhead();
    out->runtime_allocations = perf_runtime_allocations();
    out->broadcast_drops = web_server_broadcast_drops();
}

void performance_read_timings(ApiPerformance *const out) {
    out->timings_count = 0;
    for (size_t i = 0; i < PERF_TIMER_COUNT; i++) {
        const PerfTiming timing = perf_timing((PerfTimer)i);
        ApiWorkTiming *const entry = &out->timings[out->timings_count++];
        *entry = (ApiWorkTiming){
            .count = timing.count,
            .total_us = (int64_t)timing.total_us,
            .max_us = timing.max_us,
        };
        strlcpy(entry->name, perf_timer_names[i], sizeof(entry->name));
    }
}
