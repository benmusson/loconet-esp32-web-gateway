/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "test.h"
#include "train_harness.h"

static const TrainLink acquiring = {.acquiring = true};
static const TrainLink failed = {.failed = true};
static const TrainLink powerless = {.held = true, .power_off = true};

static void the_defaults_are_valid(void) {
    TrainConfig config;
    train_default_config(&config);
    TEST_ASSERT(train_config_valid(&config));
    TEST_ASSERT(config.address == 2 && config.zone_count == 8 && config.lights_function == 0);
    TEST_ASSERT(config.zones[1].station && config.zones[3].station && !config.zones[0].station);
    TEST_ASSERT(strcmp(config.zones[1].name, "Station 1") == 0 && strcmp(config.zones[4].name, "Zone 5") == 0);
}

static void duplicate_sensors_are_invalid(void) {
    TrainConfig config;
    train_default_config(&config);
    config.zones[1].sensor = config.zones[0].sensor;
    TEST_ASSERT(!train_config_valid(&config));
}

static void timetable_values_are_checked(void) {
    TrainConfig config = calm_config();
    config.timetable.dwell_min_s = DWELL_S + 1;
    TEST_ASSERT(!train_config_valid(&config));
    config = calm_config();
    config.timetable.reverse_percent = 101;
    TEST_ASSERT(!train_config_valid(&config));
    config = calm_config();
    config.timetable.extra_laps_max = 0;
    TEST_ASSERT(!train_config_valid(&config));
    config.timetable.extra_laps_max = 4;
    TEST_ASSERT(!train_config_valid(&config));
    config = calm_config();
    config.timetable.express_speed = 127;
    TEST_ASSERT(!train_config_valid(&config));
}

static void starting_acquires_the_loco_and_turns_the_lights_on(void) {
    reset();
    train_start(&train);
    const TrainOutput first = tick(released);
    TEST_ASSERT(first.acquire && train.state == TRAIN_STARTING && train.mode == TRAIN_MODE_TIMETABLE);
    TEST_ASSERT((train.functions & LIGHTS) != 0);
}

static void an_unknown_position_is_found_running_forward_at_leisurely_speed(void) {
    reset();
    train.direction = LOCONET_DIRECTION_REVERSE;
    set_off();
    TEST_ASSERT(train.state == TRAIN_LOCATING && train.direction == LOCONET_DIRECTION_FORWARD);
    TEST_ASSERT(train.speed == train.config.timetable.leisurely_speed && train.plan_count == 0);
    enter(5);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.zone == 5 && train.speed == regular_speed());
    TEST_ASSERT(train.plan_count == TRAIN_TIMETABLE_LENGTH);
    TEST_ASSERT(train.plan[0].from == TRAIN_NO_ZONE && train.plan[0].to == STATION_ONE);
}

static void starting_between_stations_heads_for_the_next_one(void) {
    started_in_zone(6);
    const TrainTrip *const trip = &train.plan[0];
    TEST_ASSERT(trip->from == TRAIN_NO_ZONE && trip->to == STATION_ONE && trip->laps == 0);
    TEST_ASSERT(trip->pace == TRAIN_PACE_REGULAR && train.state == TRAIN_RUNNING);
    TEST_ASSERT(train.plan[1].from == STATION_ONE && train.plan[1].to == STATION_TWO);
}

static void starting_at_a_station_departs_at_once(void) {
    started_in_zone(STATION_ONE);
    TEST_ASSERT(train.plan[0].from == STATION_ONE && train.plan[0].to == STATION_TWO);
    TEST_ASSERT(train.plan[0].dwell_s == 0 && train.state == TRAIN_RUNNING && train.speed == regular_speed());
}

static void a_forward_trip_slows_before_the_station_and_boards(void) {
    started_in_zone(STATION_ONE);
    enter(3);
    TEST_ASSERT(train.state == TRAIN_ARRIVING && train.speed == approach_speed(STATION_TWO));
    enter(STATION_TWO);
    TEST_ASSERT(train.state == TRAIN_ARRIVING);
    now += train.config.zones[STATION_TWO - 1].stop_delay_s * SECOND_MS;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_BOARDING && train.speed == 0 && train.trips == 1);
    TEST_ASSERT(train.plan[0].from == STATION_TWO && train.plan_count == TRAIN_TIMETABLE_LENGTH);
    TEST_ASSERT(train.deadline_ms == now + DWELL_S * SECOND_MS);
    wait_for_deadline();
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.speed == regular_speed());
}

static void a_reverse_trip_slows_in_the_zone_after_the_station(void) {
    TrainConfig config = calm_config();
    config.timetable.reverse_percent = 100;
    reset_with(&config);
    enter(STATION_TWO);
    set_off();
    TEST_ASSERT(train.direction == LOCONET_DIRECTION_REVERSE && train.plan[0].to == STATION_ONE);
    TEST_ASSERT(train_next_zone(&train, STATION_TWO) == 3 && train.state == TRAIN_RUNNING);
    enter(3);
    TEST_ASSERT(train.state == TRAIN_ARRIVING && train.speed == approach_speed(STATION_ONE));
    enter(STATION_ONE);
    wait_for_deadline();
    TEST_ASSERT(train.state == TRAIN_BOARDING && train.plan[0].direction == LOCONET_DIRECTION_FORWARD);
    wait_for_deadline();
    TEST_ASSERT(train.direction == LOCONET_DIRECTION_FORWARD && train.state == TRAIN_RUNNING);
}

static void extra_laps_pass_through_every_station(void) {
    TrainConfig config = calm_config();
    config.timetable.extra_laps_percent = 100;
    config.timetable.extra_laps_max = 1;
    reset_with(&config);
    enter(STATION_ONE);
    set_off();
    TEST_ASSERT(train.plan[0].laps == 1);
    enter(3);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.speed == regular_speed());
    enter(STATION_TWO);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.plan[0].laps == 0);
    for (uint8_t zone = 5; zone <= 8; zone++) enter(zone);
    enter(1);
    enter(STATION_ONE);
    TEST_ASSERT(train.state == TRAIN_RUNNING);
    enter(3);
    TEST_ASSERT(train.state == TRAIN_ARRIVING);
}

static void a_missed_entry_sensor_still_stops_in_the_station(void) {
    started_in_zone(STATION_ONE);
    enter(STATION_TWO);
    TEST_ASSERT(train.state == TRAIN_ARRIVING && train.speed == approach_speed(STATION_TWO));
    TEST_ASSERT(train.deadline_ms == now + train.config.zones[STATION_TWO - 1].stop_delay_s * SECOND_MS);
    wait_for_deadline();
    TEST_ASSERT(train.state == TRAIN_BOARDING);
}

static void a_zone_two_ahead_is_taken_quietly_for_the_tail(void) {
    TrainConfig config = calm_config();
    config.timetable.reverse_percent = 100;
    reset_with(&config);
    enter(STATION_TWO);
    set_off();
    now += 5 * SECOND_MS;
    enter(STATION_ONE);
    TEST_ASSERT(train.zone == STATION_ONE && train.message == TRAIN_MESSAGE_NONE);
    TEST_ASSERT(train.state == TRAIN_ARRIVING && train.zone_stats[STATION_TWO - 1].last_ms == TRAIN_NO_TIME);
}

static void a_skipped_zone_is_reported_and_the_train_carries_on(void) {
    started_in_zone(5);
    enter(8);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.zone == 8);
    TEST_ASSERT(train.message == TRAIN_MESSAGE_ZONE_SKIPPED && train.message_zone == 6);
}

static void a_missed_zone_stalls_the_train(void) {
    started_in_zone(5);
    now += train.config.zones[4].timeout_s * SECOND_MS - 1;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_RUNNING);
    now += 1;
    const TrainOutput stalled = tick(held);
    TEST_ASSERT(train.state == TRAIN_STALLED && train.message == TRAIN_MESSAGE_STALLED && train.message_zone == 6);
    TEST_ASSERT(stalled.drive && stalled.speed == 0);
}

static void a_slower_train_is_given_longer(void) {
    reset();
    enter(6);
    drive_at(20);
    TEST_ASSERT(train.state == TRAIN_RUNNING);
    TEST_ASSERT(train.deadline_ms == now + 2 * train.config.zones[5].timeout_s * SECOND_MS);
    drive_at(80);
    enter(7);
    TEST_ASSERT(train.deadline_ms == now + train.config.zones[6].timeout_s * SECOND_MS);
}

static void a_train_never_found_reports_so(void) {
    reset();
    set_off();
    const int64_t lap_ms = 8 * 30 * SECOND_MS * 40 / 25;
    now += lap_ms - 1;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_LOCATING);
    now += 1;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_STALLED && train.message == TRAIN_MESSAGE_NOT_FOUND);
}

static void try_again_restarts_a_stalled_train(void) {
    started_in_zone(5);
    wait_for_deadline();
    train_start(&train);
    tick(held);
    tick(held);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.message == TRAIN_MESSAGE_NONE);
}

static void the_speed_limit_caps_every_speed(void) {
    reset();
    train.config.speed_limit = 10;
    drive_at(100);
    TEST_ASSERT(train.speed == 10);
}

static void driving_by_hand_ends_the_timetable_but_keeps_stall_detection(void) {
    started_in_zone(1);
    drive_at(15);
    TEST_ASSERT(train.mode == TRAIN_MODE_MANUAL && train.speed == 15 && train.plan_count == 0);
    enter(STATION_ONE);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.speed == 15);
    wait_for_deadline();
    TEST_ASSERT(train.state == TRAIN_STALLED);
}

static void a_direction_by_hand_turns_the_train(void) {
    started_in_zone(6);
    const TrainDriveRequest request = {.set_direction = true, .direction = LOCONET_DIRECTION_REVERSE};
    train_drive(&train, &request);
    const TrainOutput output = tick(held);
    TEST_ASSERT(train.mode == TRAIN_MODE_MANUAL && train.plan_count == 0);
    TEST_ASSERT(output.drive && output.direction == LOCONET_DIRECTION_REVERSE && output.speed == regular_speed());
    TEST_ASSERT(train_next_zone(&train, 6) == 5);
    enter(5);
    TEST_ASSERT(train.message == TRAIN_MESSAGE_NONE && train.state == TRAIN_RUNNING);
}

static void a_function_alone_keeps_the_timetable(void) {
    started_in_zone(1);
    const TrainDriveRequest bell = {.function_mask = LOCONET_FUNCTION(1), .functions = LOCONET_FUNCTION(1)};
    train_drive(&train, &bell);
    TEST_ASSERT(train.mode == TRAIN_MODE_TIMETABLE && train.state == TRAIN_ARRIVING);
    TEST_ASSERT((train.functions & LOCONET_FUNCTION(1)) != 0);
}

static void a_failed_acquire_stops_with_a_message(void) {
    reset();
    train_start(&train);
    tick(released);
    tick(acquiring);
    tick(failed);
    TEST_ASSERT(train.state == TRAIN_STOPPED && train.message == TRAIN_MESSAGE_NO_CONTROL);
}

static void losing_the_throttle_while_running_stops_the_train(void) {
    started_in_zone(1);
    tick(released);
    TEST_ASSERT(train.state == TRAIN_STOPPED && train.message == TRAIN_MESSAGE_TAKEN_OVER);
}

static void running_time_counts_only_while_moving(void) {
    started_in_zone(1);
    now += 5 * SECOND_MS;
    tick(held);
    TEST_ASSERT(train.running_ms == 5 * SECOND_MS);
    train_stop(&train);
    tick(held);
    now += 5 * SECOND_MS;
    tick(held);
    TEST_ASSERT(train.running_ms == 5 * SECOND_MS);
}

static void without_stations_the_train_runs_round(void) {
    TrainConfig config = calm_config();
    config.zones[STATION_ONE - 1].station = false;
    config.zones[STATION_TWO - 1].station = false;
    reset_with(&config);
    enter(1);
    set_off();
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.plan_count == 0 && train.speed == regular_speed());
    for (uint8_t zone = 2; zone <= 8; zone++) enter(zone);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.speed == regular_speed());
    train_finish(&train, false, now);
    TEST_ASSERT(train.state == TRAIN_STOPPED && train.speed == 0);
}

static void track_power_off_halts_the_train_with_its_cause(void) {
    started_in_zone(5);
    tick(powerless);
    TEST_ASSERT(train.state == TRAIN_STALLED && train.message == TRAIN_MESSAGE_POWER_OFF && train.speed == 0);
    now += train.config.zones[4].timeout_s * SECOND_MS;
    tick(powerless);
    TEST_ASSERT(train.message == TRAIN_MESSAGE_POWER_OFF);
}

static const Test tests[] = {
    {"the defaults are valid", the_defaults_are_valid},
    {"duplicate sensors are invalid", duplicate_sensors_are_invalid},
    {"timetable values are checked", timetable_values_are_checked},
    {"starting acquires the loco and turns the lights on", starting_acquires_the_loco_and_turns_the_lights_on},
    {"an unknown position is found running forward at leisurely speed",
     an_unknown_position_is_found_running_forward_at_leisurely_speed},
    {"starting between stations heads for the next one", starting_between_stations_heads_for_the_next_one},
    {"starting at a station departs at once", starting_at_a_station_departs_at_once},
    {"a forward trip slows before the station and boards", a_forward_trip_slows_before_the_station_and_boards},
    {"a reverse trip slows in the zone after the station", a_reverse_trip_slows_in_the_zone_after_the_station},
    {"extra laps pass through every station", extra_laps_pass_through_every_station},
    {"a missed entry sensor still stops in the station", a_missed_entry_sensor_still_stops_in_the_station},
    {"a zone two ahead is taken quietly for the tail", a_zone_two_ahead_is_taken_quietly_for_the_tail},
    {"a skipped zone is reported and the train carries on", a_skipped_zone_is_reported_and_the_train_carries_on},
    {"a missed zone stalls the train", a_missed_zone_stalls_the_train},
    {"a slower train is given longer", a_slower_train_is_given_longer},
    {"a train never found reports so", a_train_never_found_reports_so},
    {"try again restarts a stalled train", try_again_restarts_a_stalled_train},
    {"the speed limit caps every speed", the_speed_limit_caps_every_speed},
    {"driving by hand ends the timetable but keeps stall detection",
     driving_by_hand_ends_the_timetable_but_keeps_stall_detection},
    {"a direction by hand turns the train", a_direction_by_hand_turns_the_train},
    {"a function alone keeps the timetable", a_function_alone_keeps_the_timetable},
    {"a failed acquire stops with a message", a_failed_acquire_stops_with_a_message},
    {"losing the throttle while running stops the train", losing_the_throttle_while_running_stops_the_train},
    {"running time counts only while moving", running_time_counts_only_while_moving},
    {"without stations the train runs round", without_stations_the_train_runs_round},
    {"track power off halts the train with its cause", track_power_off_halts_the_train_with_its_cause},
};

const TestSuite train_tests = {"train", tests, TEST_COUNT(tests)};
