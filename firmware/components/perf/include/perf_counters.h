/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef PERF_COUNTERS_H
#define PERF_COUNTERS_H

#include <stddef.h>
#include <stdint.h>

/** @brief Who a block of the gateway's own heap belongs to. */
typedef enum PerfTag {
    PERF_TAG_VILLAGE = 0,
    PERF_TAG_TRAIN,
    PERF_TAG_LIGHTS,
    PERF_TAG_EVENTS,
    PERF_TAG_HTTP,
    PERF_TAG_STORE,
    PERF_TAG_WEATHER,
    PERF_TAG_SYSTEM,
    PERF_TAG_COUNT,
} PerfTag;

/** @brief A stretch of the gateway's own work that is timed. */
typedef enum PerfTimer {
    PERF_TIMER_GATEWAY_TICK = 0,
    PERF_TIMER_LOCONET_MESSAGE,
    PERF_TIMER_HTTP_TRAIN,
    PERF_TIMER_HTTP_LAYOUT,
    PERF_TIMER_HTTP_LIGHTS,
    PERF_TIMER_HTTP_VILLAGE,
    PERF_TIMER_HTTP_SYSTEM,
    PERF_TIMER_HTTP_ASSETS,
    PERF_TIMER_VILLAGE_SAVE,
    PERF_TIMER_LIGHTS_APPLY,
    PERF_TIMER_EVENT_BROADCAST,
    PERF_TIMER_COUNT,
} PerfTimer;

/** @brief The bytes a tag holds now and the most it has held at once. */
typedef struct PerfHeld {
    size_t current;
    size_t peak;
} PerfHeld;

/** @brief How often a stretch of work ran, its time in all and its longest run, in microseconds. */
typedef struct PerfTiming {
    uint32_t count;
    uint64_t total_us;
    uint32_t max_us;
} PerfTiming;

extern const char *const perf_tag_names[PERF_TAG_COUNT];

extern const char *const perf_timer_names[PERF_TIMER_COUNT];

/** @brief Told of the first allocation a tag makes after boot finished, so it can be logged. */
typedef void (*PerfRuntimeReport)(PerfTag tag, size_t size);

/**
 * @brief Boot has finished: from now on the gateway's own code should take nothing from the heap. Every perf_malloc()
 *        or perf_calloc() after this is counted as a runtime allocation, and @p report hears of each tag's first.
 */
void perf_boot_finished(PerfRuntimeReport report);

/** @brief How many blocks the gateway's own code has allocated since boot finished. */
uint32_t perf_runtime_allocations(void);

/** @brief Allocate @p size bytes for @p tag, counted against it until perf_free(). NULL when out of memory. */
void *perf_malloc(PerfTag tag, size_t size);

/** @brief Allocate @p count zeroed items of @p size bytes for @p tag. */
void *perf_calloc(PerfTag tag, size_t count, size_t size);

/** @brief Free a block from perf_malloc() or perf_calloc(), taking it off its tag. Does nothing with NULL. */
void perf_free(void *pointer);

/** @brief What @p tag holds. */
PerfHeld perf_held(PerfTag tag);

/** @brief The bytes each block's bookkeeping takes on top of what was asked for. */
size_t perf_overhead(void);

/** @brief A clock in microseconds for timing work. */
int64_t perf_now_us(void);

/** @brief Count one run of @p timer that began at @p started_us. */
void perf_time(PerfTimer timer, int64_t started_us);

/** @brief How @p timer has run since start; its longest run is since the last read, which starts it again. */
PerfTiming perf_timing(PerfTimer timer);

#endif
