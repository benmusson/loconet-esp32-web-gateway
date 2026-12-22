/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>

#include "lights_sun.h"
#include "test.h"

#define SUN_TOLERANCE_MIN 2

static bool sun_near(const int32_t minute, const int32_t expected) {
    return minute != LIGHTS_SUN_NONE && abs(minute - expected) <= SUN_TOLERANCE_MIN;
}

static void a_date_counts_days_from_1970(void) {
    TEST_ASSERT(lights_sun_day(1970, 1, 1) == 0);
    TEST_ASSERT(lights_sun_day(1969, 12, 31) == -1);
    TEST_ASSERT(lights_sun_day(2000, 3, 1) == 11017);
    TEST_ASSERT(lights_sun_day(2026, 12, 22) == 20809);
}

static void sunset_matches_published_times(void) {
    TEST_ASSERT(sun_near(lights_sun_set(lights_sun_day(2026, 12, 21), 5151, -13), 15 * 60 + 53));
    TEST_ASSERT(sun_near(lights_sun_set(lights_sun_day(2026, 12, 22), 4188, -8763), 22 * 60 + 23));
    TEST_ASSERT(sun_near(lights_sun_set(lights_sun_day(2026, 12, 21), -3387, 15121), 9 * 60 + 5));
}

static void sunset_can_fall_on_the_next_utc_day(void) {
    TEST_ASSERT(sun_near(lights_sun_set(lights_sun_day(2026, 6, 21), 4071, -7401), 24 * 60 + 31));
}

static void polar_night_has_no_sunset(void) {
    TEST_ASSERT(lights_sun_set(lights_sun_day(2026, 12, 21), 6965, 1896) == LIGHTS_SUN_NONE);
    TEST_ASSERT(lights_sun_set(lights_sun_day(2026, 6, 21), 7800, 1560) == LIGHTS_SUN_NONE);
}

static const Test tests[] = {
    {.name = "a date counts days from 1970", .run = a_date_counts_days_from_1970},
    {.name = "sunset matches published times", .run = sunset_matches_published_times},
    {.name = "sunset can fall on the next UTC day", .run = sunset_can_fall_on_the_next_utc_day},
    {.name = "polar night has no sunset", .run = polar_night_has_no_sunset},
};

const TestSuite lights_sun_tests = {.name = "lights_sun", .tests = tests, .count = TEST_COUNT(tests)};
