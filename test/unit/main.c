/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "test.h"

static const TestSuite *const suites[] = {
    &layout_tests,
    &packets_tests,
    &dcc_tests,
    &throttle_tests,
    &json_request_tests,
    &train_tests,
    &train_service_tests,
    &train_plan_tests,
    &json_train_tests,
};

int main(void) {
    return test_run_suites(suites, TEST_COUNT(suites));
}
