/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "perf_counters.h"
#include "test.h"

static void a_tag_counts_what_it_holds_and_its_peak(void) {
    const PerfHeld before = perf_held(PERF_TAG_WEATHER);
    char *const first = perf_malloc(PERF_TAG_WEATHER, 100);
    char *const second = perf_calloc(PERF_TAG_WEATHER, 10, 30);
    TEST_ASSERT(first && second && second[299] == 0);
    TEST_ASSERT(perf_held(PERF_TAG_WEATHER).current == before.current + 400);
    perf_free(first);
    TEST_ASSERT(perf_held(PERF_TAG_WEATHER).current == before.current + 300);
    perf_free(second);
    perf_free(NULL);
    const PerfHeld after = perf_held(PERF_TAG_WEATHER);
    TEST_ASSERT(after.current == before.current && after.peak >= before.current + 400);
    TEST_ASSERT(perf_held(PERF_TAG_TRAIN).current == 0);
}

static void a_timer_counts_runs_and_keeps_the_longest_until_read(void) {
    const PerfTiming before = perf_timing(PERF_TIMER_VILLAGE_SAVE);
    const int64_t now = perf_now_us();
    perf_time(PERF_TIMER_VILLAGE_SAVE, now - 500);
    perf_time(PERF_TIMER_VILLAGE_SAVE, now - 200);
    const PerfTiming read = perf_timing(PERF_TIMER_VILLAGE_SAVE);
    TEST_ASSERT(read.count == before.count + 2 && read.total_us >= before.total_us + 700 && read.max_us >= 500);
    TEST_ASSERT(perf_timing(PERF_TIMER_VILLAGE_SAVE).max_us == 0);
}

static const Test tests[] = {
    {.name = "a tag counts what it holds and its peak", .run = a_tag_counts_what_it_holds_and_its_peak},
    {.name = "a timer counts runs and keeps the longest until read",
     .run = a_timer_counts_runs_and_keeps_the_longest_until_read},
};

const TestSuite perf_tests = {.name = "perf", .tests = tests, .count = TEST_COUNT(tests)};
