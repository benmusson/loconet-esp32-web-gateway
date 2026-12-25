/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_TEST_H
#define GATEWAY_TEST_H

#include <stdbool.h>

typedef void (*TestFunction)(void);

typedef struct Test {
    const char *name;
    TestFunction run;
} Test;

typedef struct TestSuite {
    const char *name;
    const Test *tests;
    int count;
} TestSuite;

#define TEST_COUNT(tests) ((int)(sizeof(tests) / sizeof((tests)[0])))
#define TEST_ASSERT(condition) test_assert((condition), #condition, __FILE__, __LINE__)

void test_assert(bool passed, const char *expression, const char *file, int line);
int test_run_suites(const TestSuite *const *suites, int count);

extern const TestSuite layout_tests;
extern const TestSuite packets_tests;
extern const TestSuite dcc_tests;
extern const TestSuite throttle_tests;
extern const TestSuite api_codec_tests;
extern const TestSuite api_map_tests;
extern const TestSuite api_map_train_tests;
extern const TestSuite train_saved_tests;
extern const TestSuite train_learn_tests;
extern const TestSuite train_tests;
extern const TestSuite train_service_tests;
extern const TestSuite train_plan_tests;
extern const TestSuite lights_tests;
extern const TestSuite lights_saved_tests;
extern const TestSuite lights_message_tests;
extern const TestSuite lights_schedule_tests;
extern const TestSuite frame_ring_tests;
extern const TestSuite saved_forms_tests;
extern const TestSuite no_heap_tests;
extern const TestSuite wled_ws_tests;
extern const TestSuite wled_tests;
extern const TestSuite lights_moments_tests;
extern const TestSuite village_saved_tests;
extern const TestSuite api_codec_stream_tests;
extern const TestSuite perf_tests;
extern const TestSuite api_map_snapshot_tests;
extern const TestSuite settings_tests;

#endif
