/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stddef.h>
#include <string.h>

#include "test.h"
#include "train_clock.h"
#include "train_harness.h"

#define MINUTE(hours, minutes) ((hours) * 60 + (minutes))
#define MONDAY 0
#define TUESDAY 1
#define FRIDAY 4
#define SATURDAY 5
#define SUNDAY 6
#define ON(day, hours, minutes) train_clock_week_minute(day, MINUTE(hours, minutes))

static TrainOutput tick_at(const int minute, const TrainLink link) {
    return train_tick(&train, now, minute, link);
}

static void cross_into(const uint8_t zone, const int seconds) {
    now += seconds * SECOND_MS;
    enter(zone);
}

static TrainSchedule every_day(const int start, const int stop) {
    TrainSchedule schedule = api_train_config_default.schedule;
    schedule.enabled = true;
    for (int day = 0; day < TRAIN_DAYS_PER_WEEK; day++) {
        train_clock_text(start, schedule.days[day].start);
        train_clock_text(stop, schedule.days[day].stop);
    }
    return schedule;
}

static void reset_with_schedule(const int start, const int stop) {
    TrainConfig config = calm_config();
    config.schedule = every_day(start, stop);
    reset_with(&config);
}

static void finishing_parks_at_the_next_station(void) {
    started_in_zone(6);
    train_finish(&train, false, now);
    TEST_ASSERT(train.finishing && train.state == TRAIN_RUNNING && train.plan_count == 1);
    TEST_ASSERT(train.plan[0].to == STATION_ONE && train.plan[0].laps == 0);
    enter(7);
    enter(8);
    enter(1);
    enter(STATION_ONE);
    wait_for_deadline();
    TEST_ASSERT(train.state == TRAIN_STOPPED && train.mode == TRAIN_MODE_MANUAL && !train.finishing);
    TEST_ASSERT(train.plan_count == 0 && train.trips == 1 && (train.functions & LIGHTS) != 0);
}

static void finishing_drops_the_extra_laps(void) {
    TrainConfig config = calm_config();
    config.timetable.extra_laps_percent = 100;
    reset_with(&config);
    enter(STATION_ONE);
    set_off();
    enter(3);
    TEST_ASSERT(train.plan[0].laps > 0 && train.state == TRAIN_RUNNING);
    train_finish(&train, false, now);
    TEST_ASSERT(train.plan[0].to == STATION_TWO && train.plan[0].laps == 0);
    enter(STATION_TWO);
    TEST_ASSERT(train.state == TRAIN_ARRIVING);
    wait_for_deadline();
    TEST_ASSERT(train.state == TRAIN_STOPPED && train.mode == TRAIN_MODE_MANUAL);
}

static void finishing_in_the_zone_before_a_station_slows_at_once(void) {
    TrainConfig config = calm_config();
    config.timetable.extra_laps_percent = 100;
    reset_with(&config);
    enter(STATION_ONE);
    set_off();
    enter(3);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.speed == regular_speed());
    now += 2 * SECOND_MS;
    train_finish(&train, false, now);
    TEST_ASSERT(train.state == TRAIN_ARRIVING && train.speed == approach_speed(STATION_TWO));
    TEST_ASSERT(train.deadline_ms == now + 2 * train.config.zones[2].timeout_s * SECOND_MS);
}

static void finishing_while_arriving_keeps_the_destination(void) {
    started_in_zone(1);
    TEST_ASSERT(train.state == TRAIN_ARRIVING);
    train_finish(&train, true, now);
    TEST_ASSERT(train.plan[0].to == STATION_ONE && train.finishing);
    enter(STATION_ONE);
    wait_for_deadline();
    TEST_ASSERT(train.state == TRAIN_STOPPED && (train.functions & LIGHTS) == 0);
}

static void finishing_while_boarding_parks_at_once(void) {
    started_in_zone(1);
    enter(STATION_ONE);
    wait_for_deadline();
    TEST_ASSERT(train.state == TRAIN_BOARDING);
    train_finish(&train, false, now);
    TEST_ASSERT(train.state == TRAIN_STOPPED && !train.finishing && train.plan_count == 0);
}

static void finishing_before_setting_off_parks_with_the_lights_off(void) {
    reset();
    train_start(&train);
    train_finish(&train, true, now);
    TEST_ASSERT(train.state == TRAIN_STOPPED && train.mode == TRAIN_MODE_MANUAL);
    TEST_ASSERT((train.functions & LIGHTS) == 0);
}

static void a_schedule_may_cross_midnight(void) {
    const TrainSchedule evening = every_day(MINUTE(17, 0), MINUTE(21, 0));
    const TrainSchedule night = every_day(MINUTE(22, 0), MINUTE(2, 0));
    TEST_ASSERT(train_schedule_active_day(&evening, ON(FRIDAY, 18, 0)) == FRIDAY);
    TEST_ASSERT(train_schedule_active_day(&evening, ON(FRIDAY, 21, 0)) == TRAIN_NO_DAY);
    TEST_ASSERT(train_schedule_active_day(&night, ON(FRIDAY, 23, 0)) == FRIDAY);
    TEST_ASSERT(train_schedule_active_day(&night, ON(SATURDAY, 1, 0)) == FRIDAY);
    TEST_ASSERT(train_schedule_active_day(&night, ON(SATURDAY, 12, 0)) == TRAIN_NO_DAY);
    TEST_ASSERT(train_schedule_active_day(&night, ON(SATURDAY, 2, 0)) == TRAIN_NO_DAY);
}

static void sunday_night_runs_into_monday(void) {
    TrainSchedule schedule = every_day(MINUTE(22, 0), MINUTE(1, 30));
    for (int day = MONDAY; day < SUNDAY; day++) schedule.days[day].enabled = false;
    TEST_ASSERT(train_schedule_active_day(&schedule, ON(SUNDAY, 23, 0)) == SUNDAY);
    TEST_ASSERT(train_schedule_active_day(&schedule, ON(MONDAY, 1, 0)) == SUNDAY);
    TEST_ASSERT(train_schedule_active_day(&schedule, ON(MONDAY, 1, 30)) == TRAIN_NO_DAY);
    TEST_ASSERT(train_schedule_active_day(&schedule, ON(SATURDAY, 23, 0)) == TRAIN_NO_DAY);
}

static void each_day_has_its_own_times(void) {
    TrainSchedule schedule = every_day(MINUTE(17, 0), MINUTE(21, 0));
    schedule.days[TUESDAY].enabled = false;
    strcpy(schedule.days[SATURDAY].start, "10:00");
    TEST_ASSERT(train_schedule_active_day(&schedule, ON(TUESDAY, 18, 0)) == TRAIN_NO_DAY);
    TEST_ASSERT(train_schedule_active_day(&schedule, ON(SATURDAY, 11, 0)) == SATURDAY);
    TEST_ASSERT(train_schedule_active_day(&schedule, ON(FRIDAY, 11, 0)) == TRAIN_NO_DAY);
    TEST_ASSERT(train_schedule_active_day(&schedule, ON(MONDAY, 17, 0)) == MONDAY);
}

static void the_next_start_skips_disabled_days(void) {
    TrainSchedule schedule = every_day(MINUTE(17, 0), MINUTE(21, 0));
    TEST_ASSERT(train_schedule_next_start(&schedule, ON(MONDAY, 12, 0)) == ON(MONDAY, 17, 0));
    TEST_ASSERT(train_schedule_next_start(&schedule, ON(MONDAY, 21, 0)) == ON(TUESDAY, 17, 0));
    for (int day = MONDAY; day < SUNDAY; day++) schedule.days[day].enabled = false;
    TEST_ASSERT(train_schedule_next_start(&schedule, ON(MONDAY, 12, 0)) == ON(SUNDAY, 17, 0));
    TEST_ASSERT(train_schedule_next_start(&schedule, ON(SUNDAY, 18, 0)) == ON(SUNDAY, 17, 0));
    schedule.days[SUNDAY].enabled = false;
    TEST_ASSERT(train_schedule_next_start(&schedule, ON(MONDAY, 12, 0)) == TRAIN_MINUTE_UNKNOWN);
}

static void a_disabled_day_keeps_the_train_still(void) {
    TrainConfig config = calm_config();
    config.schedule = every_day(MINUTE(17, 0), MINUTE(21, 0));
    config.schedule.days[TUESDAY].enabled = false;
    reset_with(&config);
    tick_at(ON(TUESDAY, 16, 59), released);
    tick_at(ON(TUESDAY, 17, 0), released);
    TEST_ASSERT(train.mode == TRAIN_MODE_MANUAL && train.schedule_known && !train.schedule_active);
}

static void the_timetable_runs_from_start_to_stop(void) {
    reset_with_schedule(MINUTE(17, 0), MINUTE(21, 0));
    enter(6);
    tick_at(MINUTE(16, 59), released);
    TEST_ASSERT(train.state == TRAIN_STOPPED && train.schedule_known && !train.schedule_active);
    const TrainOutput starting = tick_at(MINUTE(17, 0), released);
    TEST_ASSERT(train.mode == TRAIN_MODE_TIMETABLE && train.state == TRAIN_STARTING && starting.changed);
    TEST_ASSERT(train.schedule_active);
    tick_at(MINUTE(17, 0), released);
    tick_at(MINUTE(17, 0), held);
    TEST_ASSERT(train.state == TRAIN_RUNNING);
    tick_at(MINUTE(21, 0), held);
    TEST_ASSERT(train.finishing && !train.schedule_active);
    enter(7);
    enter(8);
    enter(1);
    enter(STATION_ONE);
    now = train.deadline_ms;
    tick_at(MINUTE(21, 0), held);
    TEST_ASSERT(train.state == TRAIN_STOPPED && (train.functions & LIGHTS) == 0);
}

static void the_schedule_may_run_past_midnight(void) {
    reset_with_schedule(MINUTE(22, 0), MINUTE(2, 0));
    tick_at(MINUTE(21, 59), released);
    tick_at(MINUTE(22, 0), released);
    TEST_ASSERT(train.mode == TRAIN_MODE_TIMETABLE);
    tick_at(MINUTE(23, 59), released);
    tick_at(ON(TUESDAY, 0, 0), released);
    TEST_ASSERT(train.mode == TRAIN_MODE_TIMETABLE && train.schedule_active);
    tick_at(ON(TUESDAY, 2, 0), released);
    TEST_ASSERT(train.mode == TRAIN_MODE_MANUAL && !train.schedule_active && (train.functions & LIGHTS) == 0);
}

static void the_schedule_waits_for_the_clock(void) {
    reset_with_schedule(MINUTE(17, 0), MINUTE(21, 0));
    tick_at(TRAIN_MINUTE_UNKNOWN, released);
    TEST_ASSERT(!train.schedule_known && train.mode == TRAIN_MODE_MANUAL);
}

static void crossings_are_timed_at_regular_speed(void) {
    reset();
    enter(5);
    drive_at(20);
    cross_into(6, 10);
    TEST_ASSERT(train.zone_stats[4].last_ms == TRAIN_NO_TIME);
    cross_into(7, 16);
    TEST_ASSERT(train.zone_stats[5].last_ms == 8 * SECOND_MS && train.zone_stats[5].average_ms == 8 * SECOND_MS);
    TEST_ASSERT(train.zone_stats[6].entered_ms == now);
}

static void crossings_are_averaged(void) {
    reset();
    enter(5);
    drive_at(20);
    cross_into(6, 10);
    cross_into(7, 16);
    const uint8_t lap[] = {8, 1, 2, 3, 4, 5, 6};
    for (size_t i = 0; i < sizeof(lap); i++) cross_into(lap[i], 16);
    cross_into(7, 24);
    TEST_ASSERT(train.zone_stats[5].last_ms == 12 * SECOND_MS && train.zone_stats[5].average_ms == 9 * SECOND_MS);
}

static void a_speed_change_spoils_the_crossing(void) {
    reset();
    enter(5);
    drive_at(20);
    cross_into(6, 10);
    now += 5 * SECOND_MS;
    drive_at(40);
    cross_into(7, 5);
    TEST_ASSERT(train.zone_stats[5].last_ms == TRAIN_NO_TIME);
    cross_into(8, 8);
    TEST_ASSERT(train.zone_stats[6].last_ms == 8 * SECOND_MS);
}

static void a_stop_spoils_the_crossing(void) {
    started_in_zone(5);
    enter(6);
    train_stop(&train);
    cross_into(7, 60);
    TEST_ASSERT(train.zone_stats[5].last_ms == TRAIN_NO_TIME);
}

static const Test tests[] = {
    {"finishing parks at the next station", finishing_parks_at_the_next_station},
    {"finishing drops the extra laps", finishing_drops_the_extra_laps},
    {"finishing in the zone before a station slows at once", finishing_in_the_zone_before_a_station_slows_at_once},
    {"finishing while arriving keeps the destination", finishing_while_arriving_keeps_the_destination},
    {"finishing while boarding parks at once", finishing_while_boarding_parks_at_once},
    {"finishing before setting off parks with the lights off", finishing_before_setting_off_parks_with_the_lights_off},
    {"a schedule may cross midnight", a_schedule_may_cross_midnight},
    {"sunday night runs into monday", sunday_night_runs_into_monday},
    {"each day has its own times", each_day_has_its_own_times},
    {"the next start skips disabled days", the_next_start_skips_disabled_days},
    {"a disabled day keeps the train still", a_disabled_day_keeps_the_train_still},
    {"the timetable runs from start to stop", the_timetable_runs_from_start_to_stop},
    {"the schedule may run past midnight", the_schedule_may_run_past_midnight},
    {"the schedule waits for the clock", the_schedule_waits_for_the_clock},
    {"crossings are timed at regular speed", crossings_are_timed_at_regular_speed},
    {"crossings are averaged", crossings_are_averaged},
    {"a speed change spoils the crossing", a_speed_change_spoils_the_crossing},
    {"a stop spoils the crossing", a_stop_spoils_the_crossing},
};

const TestSuite train_service_tests = {"train service", tests, TEST_COUNT(tests)};
