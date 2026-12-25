/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "test.h"

static const TestSuite *const suites[] = {
    &layout_tests,
    &packets_tests,
    &dcc_tests,
    &throttle_tests,
    &api_codec_tests,
    &api_map_tests,
    &api_map_train_tests,
    &train_saved_tests,
    &train_learn_tests,
    &train_tests,
    &train_service_tests,
    &train_plan_tests,
    &lights_tests,
    &lights_saved_tests,
    &wled_ws_tests,
    &wled_tests,
    &lights_moments_tests,
    &village_saved_tests,
    &api_codec_stream_tests,
    &perf_tests,
    &api_map_snapshot_tests,
    &settings_tests,
    &saved_forms_tests,
    &lights_message_tests,
    &no_heap_tests,
    &lights_schedule_tests,
    &frame_ring_tests,
};

int main(void) {
    return test_run_suites(suites, TEST_COUNT(suites));
}
