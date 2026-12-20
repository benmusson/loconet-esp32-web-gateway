/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_request.h"
#include "test.h"

static bool drive_parses(const char *const text, ThrottleDrive *const drive) {
    cJSON *const body = cJSON_Parse(text);
    const bool parsed = json_parse_drive(body, drive);
    cJSON_Delete(body);
    return parsed;
}

static void a_drive_request_sets_only_what_it_names(void) {
    ThrottleDrive drive;
    TEST_ASSERT(drive_parses("{\"speed\":40,\"functions\":{\"0\":true,\"28\":false}}", &drive));
    TEST_ASSERT(drive.set_speed && drive.speed == 40 && !drive.set_direction && !drive.emergency_stop);
    TEST_ASSERT(drive.function_mask == (LOCONET_FUNCTION(0) | LOCONET_FUNCTION(28)));
    TEST_ASSERT(drive.functions == LOCONET_FUNCTION(0));
}

static void a_drive_request_rejects_bad_values(void) {
    ThrottleDrive drive;
    TEST_ASSERT(!drive_parses("{\"speed\":127}", &drive));
    TEST_ASSERT(!drive_parses("{\"speed\":1.5}", &drive));
    TEST_ASSERT(!drive_parses("{\"direction\":\"up\"}", &drive));
    TEST_ASSERT(!drive_parses("{\"emergency_stop\":false}", &drive));
    TEST_ASSERT(!drive_parses("{\"functions\":{\"29\":true}}", &drive));
    TEST_ASSERT(!drive_parses("{\"functions\":{\"01\":true}}", &drive));
    TEST_ASSERT(!drive_parses("{\"functions\":{\"-1\":true}}", &drive));
    TEST_ASSERT(!drive_parses("{\"functions\":{\"3\":1}}", &drive));
    TEST_ASSERT(!drive_parses("[]", &drive));
}

static void an_acquire_request_needs_an_address(void) {
    uint16_t address;
    bool steal;
    cJSON *body = cJSON_Parse("{\"address\":9999,\"steal\":true}");
    TEST_ASSERT(json_parse_acquire(body, &address, &steal) && address == 9999 && steal);
    cJSON_Delete(body);
    body = cJSON_Parse("{\"address\":10000}");
    TEST_ASSERT(!json_parse_acquire(body, &address, &steal));
    cJSON_Delete(body);
    body = cJSON_Parse("{\"steal\":true}");
    TEST_ASSERT(!json_parse_acquire(body, &address, &steal));
    cJSON_Delete(body);
}

static void power_and_switch_requests_name_their_state(void) {
    LayoutPowerState power;
    LocoNetSwitchDirection direction;
    cJSON *body = cJSON_Parse("{\"state\":\"emergency_stop\",\"direction\":\"thrown\"}");
    TEST_ASSERT(json_parse_power(body, &power) && power == LAYOUT_POWER_EMERGENCY_STOP);
    TEST_ASSERT(json_parse_switch_direction(body, &direction) && direction == LOCONET_SWITCH_DIRECTION_THROWN);
    cJSON_Delete(body);
    body = cJSON_Parse("{\"state\":\"unknown\"}");
    TEST_ASSERT(!json_parse_power(body, &power));
    cJSON_Delete(body);
}

static const Test tests[] = {
    {"a drive request sets only what it names", a_drive_request_sets_only_what_it_names},
    {"a drive request rejects bad values", a_drive_request_rejects_bad_values},
    {"an acquire request needs an address", an_acquire_request_needs_an_address},
    {"power and switch requests name their state", power_and_switch_requests_name_their_state},
};

const TestSuite json_request_tests = {"json request", tests, TEST_COUNT(tests)};
