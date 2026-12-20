/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "loconet.h"
#include "test.h"
#include "train.h"

#define SECOND_MS 1000
#define LIGHTS LOCONET_FUNCTION(0)

static const TrainLink held = {.held = true};
static const TrainLink acquiring = {.acquiring = true};
static const TrainLink failed = {.failed = true};
static const TrainLink released = {.held = false};
static const TrainLink powerless = {.held = true, .power_off = true};

static Train train;
static int64_t now;

static void reset(void) {
    TrainConfig config;
    train_default_config(&config);
    config.zones[2].station = true;
    train_init(&train, &config);
    now = SECOND_MS;
}

static TrainOutput tick(const TrainLink link) {
    return train_tick(&train, now, TRAIN_MINUTE_UNKNOWN, link);
}

static void enter(const uint8_t zone) {
    train_sensor(&train, train.config.zones[zone - 1].sensor, true, now);
}

static void started_in_zone(const uint8_t zone) {
    reset();
    enter(zone);
    train_start(&train);
    tick(released);
    tick(held);
}

static void the_defaults_are_valid(void) {
    TrainConfig config;
    train_default_config(&config);
    TEST_ASSERT(train_config_valid(&config));
    TEST_ASSERT(config.address == 2 && config.zone_count == 8 && config.lights_function == 0);
}

static void duplicate_sensors_are_invalid(void) {
    TrainConfig config;
    train_default_config(&config);
    config.zones[1].sensor = config.zones[0].sensor;
    TEST_ASSERT(!train_config_valid(&config));
}

static void starting_acquires_the_loco_and_turns_the_lights_on(void) {
    reset();
    train_start(&train);
    const TrainOutput first = tick(released);
    TEST_ASSERT(first.acquire && train.state == TRAIN_STARTING);
    TEST_ASSERT((train.functions & LIGHTS) != 0);
}

static void an_unknown_position_is_found_by_running(void) {
    reset();
    train_start(&train);
    tick(released);
    const TrainOutput moving = tick(held);
    TEST_ASSERT(train.state == TRAIN_LOCATING && moving.drive && moving.speed == train.config.cruise_speed);
    enter(5);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.zone == 5);
}

static void a_station_slows_stops_waits_and_leaves(void) {
    started_in_zone(2);
    enter(3);
    TEST_ASSERT(train.state == TRAIN_APPROACHING && train.speed == train.config.zones[2].approach_speed);
    now += train.config.zones[2].stop_delay_s * SECOND_MS;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_DWELLING && train.speed == 0);
    now += train.config.zones[2].dwell_s * SECOND_MS;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.speed == train.config.cruise_speed);
}

static void a_missed_zone_stalls_the_train(void) {
    started_in_zone(4);
    now += train.config.zones[3].timeout_s * SECOND_MS - 1;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_RUNNING);
    now += 1;
    const TrainOutput stalled = tick(held);
    TEST_ASSERT(train.state == TRAIN_STALLED && train.message == TRAIN_MESSAGE_STALLED && train.message_zone == 5);
    TEST_ASSERT(stalled.drive && stalled.speed == 0);
}

static void a_train_never_found_reports_so(void) {
    reset();
    train_start(&train);
    tick(released);
    tick(held);
    now += 8 * train.config.zones[0].timeout_s * SECOND_MS;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_STALLED && train.message == TRAIN_MESSAGE_NOT_FOUND);
}

static void try_again_restarts_a_stalled_train(void) {
    started_in_zone(4);
    now += train.config.zones[3].timeout_s * SECOND_MS;
    tick(held);
    train_start(&train);
    tick(held);
    tick(held);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.message == TRAIN_MESSAGE_NONE);
}

static void a_skipped_zone_is_reported_and_the_train_carries_on(void) {
    started_in_zone(4);
    enter(6);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.zone == 6);
    TEST_ASSERT(train.message == TRAIN_MESSAGE_ZONE_SKIPPED && train.message_zone == 5);
}

static void entering_zone_one_counts_a_lap(void) {
    started_in_zone(7);
    enter(8);
    enter(1);
    TEST_ASSERT(train.laps == 1);
    enter(1);
    TEST_ASSERT(train.laps == 1);
}

static void the_speed_limit_caps_every_speed(void) {
    reset();
    train.config.speed_limit = 10;
    const TrainDriveRequest request = {.set_speed = true, .speed = 100};
    train_drive(&train, &request);
    tick(held);
    TEST_ASSERT(train.speed == 10);
}

static void driving_by_hand_ends_attract_mode_but_keeps_stall_detection(void) {
    started_in_zone(1);
    const TrainDriveRequest request = {.set_speed = true, .speed = 15};
    train_drive(&train, &request);
    TEST_ASSERT(train.mode == TRAIN_MODE_MANUAL && train.speed == 15);
    enter(2);
    now += train.config.zones[1].timeout_s * SECOND_MS;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_STALLED);
}

static void stations_are_passed_without_stopping_by_hand(void) {
    started_in_zone(2);
    const TrainDriveRequest request = {.set_speed = true, .speed = 30};
    train_drive(&train, &request);
    enter(3);
    TEST_ASSERT(train.state == TRAIN_RUNNING && train.speed == 30);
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

static void the_schedule_window_may_cross_midnight(void) {
    const TrainSchedule evening = {.enabled = true, .start_minute = 17 * 60, .end_minute = 21 * 60};
    const TrainSchedule night = {.enabled = true, .start_minute = 22 * 60, .end_minute = 2 * 60};
    TEST_ASSERT(train_schedule_contains(&evening, 18 * 60) && !train_schedule_contains(&evening, 21 * 60));
    TEST_ASSERT(train_schedule_contains(&night, 23 * 60) && train_schedule_contains(&night, 60));
    TEST_ASSERT(!train_schedule_contains(&night, 12 * 60));
}

static void the_show_starts_and_ends_on_schedule(void) {
    reset();
    train.config.schedule.enabled = true;
    train_tick(&train, now, 16 * 60 + 59, released);
    TEST_ASSERT(train.state == TRAIN_STOPPED);
    const TrainOutput starting = train_tick(&train, now, 17 * 60, released);
    TEST_ASSERT(train.mode == TRAIN_MODE_ATTRACT && train.state == TRAIN_STARTING && starting.changed);
    train_tick(&train, now, 17 * 60, released);
    train_tick(&train, now, 17 * 60, held);
    train_tick(&train, now, 21 * 60, held);
    TEST_ASSERT(train.finishing && train.state == TRAIN_LOCATING);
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

static void a_function_alone_keeps_attract_mode(void) {
    started_in_zone(1);
    const TrainDriveRequest bell = {.function_mask = LOCONET_FUNCTION(1), .functions = LOCONET_FUNCTION(1)};
    train_drive(&train, &bell);
    TEST_ASSERT(train.mode == TRAIN_MODE_ATTRACT && train.state == TRAIN_RUNNING);
    TEST_ASSERT((train.functions & LOCONET_FUNCTION(1)) != 0);
}

static void a_waiting_train_counts_down_to_departure(void) {
    started_in_zone(2);
    enter(3);
    TEST_ASSERT(train_departs_in_ms(&train, now) == -1);
    now += train.config.zones[2].stop_delay_s * SECOND_MS;
    tick(held);
    TEST_ASSERT(train_departs_in_ms(&train, now) == train.config.zones[2].dwell_s * SECOND_MS);
    TEST_ASSERT(train_departs_in_ms(&train, now + 4 * SECOND_MS) == (train.config.zones[2].dwell_s - 4) * SECOND_MS);
}

static void finishing_parks_at_the_next_station(void) {
    started_in_zone(1);
    train_finish(&train, false);
    TEST_ASSERT(train.finishing && train.state == TRAIN_RUNNING);
    enter(2);
    enter(3);
    TEST_ASSERT(train.state == TRAIN_APPROACHING);
    now += train.config.zones[2].stop_delay_s * SECOND_MS;
    tick(held);
    TEST_ASSERT(train.state == TRAIN_STOPPED && train.mode == TRAIN_MODE_MANUAL && !train.finishing);
    TEST_ASSERT((train.functions & LIGHTS) != 0);
}

static void finishing_while_waiting_parks_at_once(void) {
    started_in_zone(2);
    enter(3);
    now += train.config.zones[2].stop_delay_s * SECOND_MS;
    tick(held);
    train_finish(&train, false);
    TEST_ASSERT(train.state == TRAIN_STOPPED && !train.finishing);
}

static void finishing_without_stations_stops_at_once(void) {
    started_in_zone(1);
    train.config.zones[2].station = false;
    train_finish(&train, false);
    TEST_ASSERT(train.state == TRAIN_STOPPED && train.speed == 0);
}

static void the_show_ends_at_a_station_with_the_lights_off(void) {
    reset();
    train.config.schedule.enabled = true;
    enter(1);
    train_tick(&train, now, 17 * 60 - 1, released);
    train_tick(&train, now, 17 * 60, released);
    train_tick(&train, now, 17 * 60, released);
    train_tick(&train, now, 17 * 60, held);
    train_tick(&train, now, 21 * 60, held);
    TEST_ASSERT(train.finishing && train.state == TRAIN_RUNNING);
    enter(2);
    enter(3);
    now += train.config.zones[2].stop_delay_s * SECOND_MS;
    train_tick(&train, now, 21 * 60, held);
    TEST_ASSERT(train.state == TRAIN_STOPPED && (train.functions & LIGHTS) == 0);
}

static void a_full_lap_is_timed(void) {
    started_in_zone(7);
    enter(8);
    enter(1);
    TEST_ASSERT(train.last_lap_ms == TRAIN_NO_TIME);
    now += 40 * SECOND_MS;
    for (uint8_t zone = 2; zone <= 8; zone++) enter(zone);
    enter(1);
    TEST_ASSERT(train.last_lap_ms == 40 * SECOND_MS && train.laps == 2);
}

static void track_power_off_halts_the_train_with_its_cause(void) {
    started_in_zone(4);
    tick(powerless);
    TEST_ASSERT(train.state == TRAIN_STALLED && train.message == TRAIN_MESSAGE_POWER_OFF && train.speed == 0);
    now += train.config.zones[3].timeout_s * SECOND_MS;
    tick(powerless);
    TEST_ASSERT(train.message == TRAIN_MESSAGE_POWER_OFF);
}

static void trips_between_zones_are_timed(void) {
    started_in_zone(4);
    now += 6 * SECOND_MS;
    enter(5);
    TEST_ASSERT(train.zone_stats[4].last_trip_ms == TRAIN_NO_TIME);
    now += 8 * SECOND_MS;
    enter(6);
    TEST_ASSERT(
        train.zone_stats[5].last_trip_ms == 8 * SECOND_MS && train.zone_stats[5].average_trip_ms == 8 * SECOND_MS
    );
    TEST_ASSERT(train.zone_stats[5].entered_ms == now);
}

static void a_stop_breaks_the_trip_timing(void) {
    started_in_zone(4);
    enter(5);
    train_stop(&train);
    now += 60 * SECOND_MS;
    enter(6);
    TEST_ASSERT(train.zone_stats[5].last_trip_ms == TRAIN_NO_TIME);
}

static void best_and_average_laps_are_kept(void) {
    started_in_zone(7);
    enter(8);
    enter(1);
    now += 40 * SECOND_MS;
    for (uint8_t zone = 2; zone <= 8; zone++) enter(zone);
    enter(1);
    now += 60 * SECOND_MS;
    for (uint8_t zone = 2; zone <= 8; zone++) enter(zone);
    enter(1);
    TEST_ASSERT(train.best_lap_ms == 40 * SECOND_MS && train.last_lap_ms == 60 * SECOND_MS);
    TEST_ASSERT(train.average_lap_ms == 45 * SECOND_MS);
}

static const Test tests[] = {
    {"the defaults are valid", the_defaults_are_valid},
    {"duplicate sensors are invalid", duplicate_sensors_are_invalid},
    {"starting acquires the loco and turns the lights on", starting_acquires_the_loco_and_turns_the_lights_on},
    {"an unknown position is found by running", an_unknown_position_is_found_by_running},
    {"a station slows, stops, waits and leaves", a_station_slows_stops_waits_and_leaves},
    {"a missed zone stalls the train", a_missed_zone_stalls_the_train},
    {"a train never found reports so", a_train_never_found_reports_so},
    {"try again restarts a stalled train", try_again_restarts_a_stalled_train},
    {"a skipped zone is reported and the train carries on", a_skipped_zone_is_reported_and_the_train_carries_on},
    {"entering zone one counts a lap", entering_zone_one_counts_a_lap},
    {"the speed limit caps every speed", the_speed_limit_caps_every_speed},
    {"driving by hand ends attract mode but keeps stall detection",
     driving_by_hand_ends_attract_mode_but_keeps_stall_detection},
    {"stations are passed without stopping by hand", stations_are_passed_without_stopping_by_hand},
    {"a failed acquire stops with a message", a_failed_acquire_stops_with_a_message},
    {"losing the throttle while running stops the train", losing_the_throttle_while_running_stops_the_train},
    {"the schedule window may cross midnight", the_schedule_window_may_cross_midnight},
    {"the show starts and ends on schedule", the_show_starts_and_ends_on_schedule},
    {"running time counts only while moving", running_time_counts_only_while_moving},
    {"a function alone keeps attract mode", a_function_alone_keeps_attract_mode},
    {"a waiting train counts down to departure", a_waiting_train_counts_down_to_departure},
    {"finishing parks at the next station", finishing_parks_at_the_next_station},
    {"a full lap is timed", a_full_lap_is_timed},
    {"track power off halts the train with its cause", track_power_off_halts_the_train_with_its_cause},
    {"trips between zones are timed", trips_between_zones_are_timed},
    {"a stop breaks the trip timing", a_stop_breaks_the_trip_timing},
    {"best and average laps are kept", best_and_average_laps_are_kept},
    {"finishing while waiting parks at once", finishing_while_waiting_parks_at_once},
    {"finishing without stations stops at once", finishing_without_stations_stops_at_once},
    {"the show ends at a station with the lights off", the_show_ends_at_a_station_with_the_lights_off},
};

const TestSuite train_tests = {"train", tests, TEST_COUNT(tests)};
