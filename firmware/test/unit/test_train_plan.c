/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "test.h"
#include "train_estimate.h"
#include "train_harness.h"
#include "train_plan.h"
#include "train_route.h"
#include "xorshift.h"

#define TRIP_SAMPLES 200
#define CROSSING_MS (10 * SECOND_MS)
#define APPROACH_CROSSING_MS (2 * CROSSING_MS)
#define STOP_DELAY_MS (3 * SECOND_MS)

static TrainTrip trips[TRIP_SAMPLES];

static void generate_trips(const TrainConfig *const config, const uint32_t seed) {
    uint32_t random = xorshift_seed(seed);
    const TrainTrip first = {.to = STATION_ONE, .direction = LOCONET_DIRECTION_FORWARD};
    TrainTrip previous = first;
    for (int i = 0; i < TRIP_SAMPLES; i++) {
        trips[i] = train_trip_after(config, &random, &previous);
        previous = trips[i];
    }
}

static void time_every_zone(const int64_t crossing_ms) {
    for (uint8_t i = 0; i < train.config.zones_count; i++) train.zone_stats[i].average_ms = crossing_ms;
}

static TrainTripTimes estimate(const uint8_t index) {
    TrainTripTimes times[TRAIN_TIMETABLE_LENGTH];
    train_estimate_plan(&train, now, times);
    return times[index];
}

static void plan_single_trip(const TrainTrip trip, const TrainState state, const uint8_t zone) {
    reset();
    train.mode = TRAIN_MODE_TIMETABLE;
    train.state = state;
    train.zone = zone;
    train.deadline_ms = now;
    train.plan[0] = trip;
    train.plan_count = 1;
}

static void a_seed_repeats_its_trips(void) {
    TrainConfig config;
    train_default_config(&config);
    loop_zones(&config);
    generate_trips(&config, 42);
    TrainTrip first_run[TRIP_SAMPLES];
    memcpy(first_run, trips, sizeof(trips));
    generate_trips(&config, 42);
    TEST_ASSERT(memcmp(first_run, trips, sizeof(trips)) == 0);
    generate_trips(&config, 43);
    TEST_ASSERT(memcmp(first_run, trips, sizeof(trips)) != 0);
}

static void a_zero_seed_still_varies(void) {
    uint32_t random = xorshift_seed(0);
    const uint32_t first = xorshift_next(&random);
    TEST_ASSERT(random != 0 && xorshift_next(&random) != first);
}

static void trips_vary_within_the_timetable(void) {
    TrainConfig config;
    train_default_config(&config);
    loop_zones(&config);
    generate_trips(&config, 7);
    bool reversed = false;
    bool extra_laps = false;
    bool paces[3] = {false, false, false};
    for (int i = 0; i < TRIP_SAMPLES; i++) {
        const TrainTrip *const trip = &trips[i];
        TEST_ASSERT(trip->from != trip->to && (trip->to == STATION_ONE || trip->to == STATION_TWO));
        TEST_ASSERT(i == 0 || trip->from == trips[i - 1].to);
        TEST_ASSERT(trip->dwell_s >= 15 && trip->dwell_s <= 45 && trip->laps <= 2);
        reversed |= trip->direction == LOCONET_DIRECTION_REVERSE;
        extra_laps |= trip->laps > 0;
        paces[trip->pace] = true;
    }
    TEST_ASSERT(reversed && extra_laps && paces[0] && paces[1] && paces[2]);
}

static void calm_trips_are_regular_and_forward(void) {
    const TrainConfig config = calm_config();
    generate_trips(&config, 7);
    for (int i = 0; i < TRIP_SAMPLES; i++) {
        TEST_ASSERT(trips[i].direction == LOCONET_DIRECTION_FORWARD && trips[i].pace == TRAIN_PACE_REGULAR);
        TEST_ASSERT(trips[i].laps == 0 && trips[i].dwell_s == DWELL_S);
    }
}

static void one_station_means_a_lap_back_to_it(void) {
    TrainConfig config = calm_config();
    config.zones[STATION_TWO - 1].station = false;
    generate_trips(&config, 7);
    TEST_ASSERT(trips[0].from == STATION_ONE && trips[0].to == STATION_ONE);
    TEST_ASSERT(train_zone_distance(&config, STATION_ONE, STATION_ONE, LOCONET_DIRECTION_FORWARD) == 8);
}

static void every_other_station_is_chosen(void) {
    TrainConfig config = calm_config();
    config.zones[6].station = true;
    generate_trips(&config, 7);
    bool seen[TRAIN_ZONE_LIMIT + 1] = {false};
    for (int i = 0; i < TRIP_SAMPLES; i++) {
        TEST_ASSERT(trips[i].to != trips[i].from && config.zones[trips[i].to - 1].station);
        seen[trips[i].to] = true;
    }
    TEST_ASSERT(seen[STATION_ONE] && seen[STATION_TWO] && seen[7]);
}

static void zones_run_both_ways_round_the_loop(void) {
    TrainConfig config;
    train_default_config(&config);
    loop_zones(&config);
    TEST_ASSERT(train_zone_ahead(&config, 8, LOCONET_DIRECTION_FORWARD) == 1);
    TEST_ASSERT(train_zone_ahead(&config, 1, LOCONET_DIRECTION_REVERSE) == 8);
    TEST_ASSERT(train_zone_ahead(&config, TRAIN_NO_ZONE, LOCONET_DIRECTION_FORWARD) == TRAIN_NO_ZONE);
    TEST_ASSERT(train_zone_distance(&config, 2, 4, LOCONET_DIRECTION_FORWARD) == 2);
    TEST_ASSERT(train_zone_distance(&config, 2, 4, LOCONET_DIRECTION_REVERSE) == 6);
    TEST_ASSERT(train_station_ahead(&config, 4, LOCONET_DIRECTION_FORWARD) == STATION_ONE);
    TEST_ASSERT(train_station_ahead(&config, 3, LOCONET_DIRECTION_REVERSE) == STATION_ONE);
    TEST_ASSERT(train_station_ahead(&config, 1, LOCONET_DIRECTION_REVERSE) == STATION_TWO);
}

static void a_plan_chains_its_trips(void) {
    reset();
    enter(STATION_ONE);
    train_plan_build(&train, true);
    TEST_ASSERT(train.plan_count == TRAIN_TIMETABLE_LENGTH && train.plan[0].from == STATION_ONE);
    TEST_ASSERT(train.plan[0].dwell_s == 0 && train.plan[1].dwell_s == DWELL_S);
    for (uint8_t i = 1; i < train.plan_count; i++) TEST_ASSERT(train.plan[i].from == train.plan[i - 1].to);
    train.finishing = true;
    train_plan_build(&train, false);
    TEST_ASSERT(train.plan_count == 1 && train.plan[0].from == TRAIN_NO_ZONE && train.plan[0].to == STATION_TWO);
}

static void a_running_train_estimates_its_whole_timetable(void) {
    started_in_zone(6);
    time_every_zone(CROSSING_MS);
    now += 4 * SECOND_MS;
    const int64_t first_arrival = 6 * SECOND_MS + 2 * CROSSING_MS + APPROACH_CROSSING_MS + STOP_DELAY_MS;
    TEST_ASSERT(estimate(0).departs_in_ms == TRAIN_NO_TIME && estimate(0).arrives_in_ms == first_arrival);
    const int64_t second_departure = first_arrival + DWELL_S * SECOND_MS;
    TEST_ASSERT(estimate(1).departs_in_ms == second_departure);
    TEST_ASSERT(estimate(1).arrives_in_ms == second_departure + CROSSING_MS + APPROACH_CROSSING_MS + STOP_DELAY_MS);
}

static void a_boarding_train_counts_down_to_departure(void) {
    started_in_zone(1);
    enter(STATION_ONE);
    wait_for_deadline();
    time_every_zone(CROSSING_MS);
    now += 5 * SECOND_MS;
    const int64_t departs_in_ms = (DWELL_S - 5) * SECOND_MS;
    TEST_ASSERT(estimate(0).departs_in_ms == departs_in_ms);
    TEST_ASSERT(estimate(0).arrives_in_ms == departs_in_ms + CROSSING_MS + APPROACH_CROSSING_MS + STOP_DELAY_MS);
}

static void a_train_stopping_arrives_when_it_stops(void) {
    started_in_zone(1);
    enter(STATION_ONE);
    now += SECOND_MS;
    TEST_ASSERT(estimate(0).arrives_in_ms == STOP_DELAY_MS - SECOND_MS);
    TEST_ASSERT(estimate(1).departs_in_ms == STOP_DELAY_MS - SECOND_MS + DWELL_S * SECOND_MS);
    TEST_ASSERT(estimate(1).arrives_in_ms == TRAIN_NO_TIME);
}

static void nothing_timed_means_no_estimates(void) {
    started_in_zone(6);
    TEST_ASSERT(estimate(0).arrives_in_ms == TRAIN_NO_TIME);
    TEST_ASSERT(estimate(1).departs_in_ms == TRAIN_NO_TIME && estimate(3).arrives_in_ms == TRAIN_NO_TIME);
}

static void an_untimed_zone_counts_as_the_mean(void) {
    started_in_zone(6);
    train.zone_stats[5].average_ms = CROSSING_MS;
    train.zone_stats[6].average_ms = 2 * CROSSING_MS;
    const int64_t mean = 15 * SECOND_MS;
    TEST_ASSERT(estimate(0).arrives_in_ms == 3 * CROSSING_MS + mean + 2 * mean + STOP_DELAY_MS);
}

static void extra_laps_and_pace_are_counted(void) {
    const TrainTrip trip = {
        .from = 2,
        .to = 4,
        .direction = LOCONET_DIRECTION_FORWARD,
        .pace = TRAIN_PACE_EXPRESS,
        .laps = 1,
    };
    plan_single_trip(trip, TRAIN_BOARDING, STATION_ONE);
    time_every_zone(12 * SECOND_MS);
    const int64_t express_crossing = 8 * SECOND_MS;
    const int64_t expected = 9 * express_crossing + 24 * SECOND_MS + STOP_DELAY_MS;
    TEST_ASSERT(estimate(0).departs_in_ms == 0 && estimate(0).arrives_in_ms == expected);
}

static void a_reverse_trip_runs_the_short_way_back(void) {
    const TrainTrip trip = {.from = 4, .to = 2, .direction = LOCONET_DIRECTION_REVERSE, .pace = TRAIN_PACE_REGULAR};
    plan_single_trip(trip, TRAIN_BOARDING, STATION_TWO);
    time_every_zone(CROSSING_MS);
    TEST_ASSERT(estimate(0).arrives_in_ms == CROSSING_MS + APPROACH_CROSSING_MS + STOP_DELAY_MS);
}

static void a_stalled_train_has_no_estimates(void) {
    const TrainTrip trip = {.from = 2, .to = 4, .direction = LOCONET_DIRECTION_FORWARD};
    plan_single_trip(trip, TRAIN_STALLED, 3);
    time_every_zone(CROSSING_MS);
    TEST_ASSERT(estimate(0).departs_in_ms == TRAIN_NO_TIME && estimate(0).arrives_in_ms == TRAIN_NO_TIME);
}

static const Test tests[] = {
    {"a seed repeats its trips", a_seed_repeats_its_trips},
    {"a zero seed still varies", a_zero_seed_still_varies},
    {"trips vary within the timetable", trips_vary_within_the_timetable},
    {"calm trips are regular and forward", calm_trips_are_regular_and_forward},
    {"one station means a lap back to it", one_station_means_a_lap_back_to_it},
    {"every other station is chosen", every_other_station_is_chosen},
    {"zones run both ways round the loop", zones_run_both_ways_round_the_loop},
    {"a plan chains its trips", a_plan_chains_its_trips},
    {"a running train estimates its whole timetable", a_running_train_estimates_its_whole_timetable},
    {"a boarding train counts down to departure", a_boarding_train_counts_down_to_departure},
    {"a train stopping arrives when it stops", a_train_stopping_arrives_when_it_stops},
    {"nothing timed means no estimates", nothing_timed_means_no_estimates},
    {"an untimed zone counts as the mean", an_untimed_zone_counts_as_the_mean},
    {"extra laps and pace are counted", extra_laps_and_pace_are_counted},
    {"a reverse trip runs the short way back", a_reverse_trip_runs_the_short_way_back},
    {"a stalled train has no estimates", a_stalled_train_has_no_estimates},
};

const TestSuite train_plan_tests = {"train plan", tests, TEST_COUNT(tests)};
