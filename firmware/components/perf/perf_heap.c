/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

#include "perf_counters.h"

typedef struct PerfBlock {
    uint32_t size;
    uint32_t tag;
} PerfBlock;

typedef struct PerfCounter {
    size_t current;
    size_t peak;
} PerfCounter;

typedef struct PerfRuntime {
    PerfRuntimeReport report;
    bool booted;
    uint32_t count;
    uint32_t reported;
} PerfRuntime;

static PerfCounter perf_counters[PERF_TAG_COUNT];
static PerfRuntime perf_runtime;

const char *const perf_tag_names[PERF_TAG_COUNT] = {
    [PERF_TAG_VILLAGE] = "village",
    [PERF_TAG_TRAIN] = "train",
    [PERF_TAG_LIGHTS] = "lights",
    [PERF_TAG_EVENTS] = "events",
    [PERF_TAG_HTTP] = "http",
    [PERF_TAG_STORE] = "store",
    [PERF_TAG_WEATHER] = "weather",
    [PERF_TAG_SYSTEM] = "system",
};

static void perf_count(const uint32_t tag, const size_t size) {
    PerfCounter *const counter = &perf_counters[tag];
    const size_t now = __atomic_add_fetch(&counter->current, size, __ATOMIC_RELAXED);
    size_t peak = __atomic_load_n(&counter->peak, __ATOMIC_RELAXED);
    while (now > peak
           && !__atomic_compare_exchange_n(&counter->peak, &peak, now, true, __ATOMIC_RELAXED, __ATOMIC_RELAXED)) {
    }
}

void perf_boot_finished(const PerfRuntimeReport report) {
    perf_runtime.report = report;
    __atomic_store_n(&perf_runtime.booted, true, __ATOMIC_RELEASE);
}

uint32_t perf_runtime_allocations(void) {
    return __atomic_load_n(&perf_runtime.count, __ATOMIC_RELAXED);
}

static void perf_note_runtime(const PerfTag tag, const size_t size) {
    if (!__atomic_load_n(&perf_runtime.booted, __ATOMIC_ACQUIRE)) return;
    __atomic_add_fetch(&perf_runtime.count, 1, __ATOMIC_RELAXED);
    const uint32_t bit = 1u << tag;
    const uint32_t before = __atomic_fetch_or(&perf_runtime.reported, bit, __ATOMIC_RELAXED);
    if (!(before & bit) && perf_runtime.report) perf_runtime.report(tag, size);
}

void *perf_malloc(const PerfTag tag, const size_t size) {
    perf_note_runtime(tag, size);
    PerfBlock *const block = malloc(sizeof(PerfBlock) + size);
    if (!block) return NULL;
    *block = (PerfBlock){.size = (uint32_t)size, .tag = (uint32_t)tag};
    perf_count(block->tag, size);
    return block + 1;
}

void *perf_calloc(const PerfTag tag, const size_t count, const size_t size) {
    if (size != 0 && count > SIZE_MAX / size) return NULL;
    void *const pointer = perf_malloc(tag, count * size);
    if (pointer) memset(pointer, 0, count * size);
    return pointer;
}

void perf_free(void *const pointer) {
    if (!pointer) return;
    PerfBlock *const block = (PerfBlock *)pointer - 1;
    __atomic_sub_fetch(&perf_counters[block->tag].current, block->size, __ATOMIC_RELAXED);
    free(block);
}

PerfHeld perf_held(const PerfTag tag) {
    return (PerfHeld){
        .current = __atomic_load_n(&perf_counters[tag].current, __ATOMIC_RELAXED),
        .peak = __atomic_load_n(&perf_counters[tag].peak, __ATOMIC_RELAXED),
    };
}

size_t perf_overhead(void) {
    return sizeof(PerfBlock);
}
