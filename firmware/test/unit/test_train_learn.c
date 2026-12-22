/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "test.h"
#include "train_harness.h"
#include "train_learn.h"

#define SILENCE_MS (30 * SECOND_MS)
#define SECTION_MS (5 * SECOND_MS)

static TrainLearn learn;

static bool report(const uint16_t address, const bool on) {
    return train_learn_sensor(&learn, address, on, now);
}

static bool pass(const uint16_t address, const uint16_t previous) {
    now += SECTION_MS;
    const bool ended = report(address, true);
    if (previous) report(previous, false);
    return ended;
}

static void lap_of(const uint16_t first, const uint16_t second, const uint16_t third) {
    pass(second, first);
    pass(third, second);
}

static void two_laps_record_the_second(void) {
    train_learn_begin(&learn, SILENCE_MS, now);
    TEST_ASSERT(learn.state == TRAIN_LEARN_WARMING && train_learn_active(&learn));
    pass(11, 0);
    lap_of(11, 12, 13);
    TEST_ASSERT(!pass(11, 13) && learn.state == TRAIN_LEARN_MEASURING && learn.count == 1);
    lap_of(11, 12, 13);
    TEST_ASSERT(learn.seen == 3);
    TEST_ASSERT(pass(11, 13) && learn.state == TRAIN_LEARN_DONE && !train_learn_active(&learn));
    TEST_ASSERT(learn.count == 3 && learn.lap_ms == 3 * SECTION_MS);
    TEST_ASSERT(learn.sections[0].address == 11 && learn.sections[0].entered_ms == 0);
    TEST_ASSERT(learn.sections[1].address == 12 && learn.sections[1].entered_ms == SECTION_MS);
    TEST_ASSERT(learn.sections[0].cleared_ms == SECTION_MS && learn.sections[1].cleared_ms == 2 * SECTION_MS);
    TEST_ASSERT(learn.sections[2].cleared_ms == 3 * SECTION_MS);
}

static void repeated_reports_of_one_section_count_once(void) {
    train_learn_begin(&learn, SILENCE_MS, now);
    pass(11, 0);
    TEST_ASSERT(!report(11, true) && learn.seen == 1);
    lap_of(11, 12, 13);
    pass(11, 13);
    report(11, true);
    report(12, true);
    report(12, true);
    TEST_ASSERT(learn.count == 2 && learn.state == TRAIN_LEARN_MEASURING);
}

static void silence_gives_up(void) {
    train_learn_begin(&learn, SILENCE_MS, now);
    pass(11, 0);
    now += SILENCE_MS - 1;
    TEST_ASSERT(!train_learn_expire(&learn, now));
    now += 1;
    TEST_ASSERT(train_learn_expire(&learn, now));
    TEST_ASSERT(learn.state == TRAIN_LEARN_FAILED && learn.problem == TRAIN_LEARN_PROBLEM_TIMEOUT);
    TEST_ASSERT(!train_learn_expire(&learn, now + SILENCE_MS));
}

static void too_many_sections_give_up(void) {
    train_learn_begin(&learn, SILENCE_MS, now);
    pass(1, 0);
    pass(2, 1);
    pass(1, 2);
    bool ended = false;
    for (uint16_t address = 2; address < 2 + TRAIN_LEARN_LIMIT && !ended; address++) ended = pass(address, 0);
    TEST_ASSERT(ended && learn.state == TRAIN_LEARN_FAILED && learn.problem == TRAIN_LEARN_PROBLEM_TOO_MANY);
    TEST_ASSERT(learn.count == TRAIN_LEARN_LIMIT);
}

static void reports_outside_learning_are_ignored(void) {
    train_learn_init(&learn);
    TEST_ASSERT(!report(5, true) && learn.state == TRAIN_LEARN_IDLE && learn.lap_ms == TRAIN_NO_TIME);
    train_learn_cancel(&learn);
    TEST_ASSERT(learn.state == TRAIN_LEARN_IDLE);
}

static void learning_drives_forward_without_stalling(void) {
    reset();
    TrainOutput out = train_learn_start(&train, &learn, now);
    TEST_ASSERT(out.changed && train.learning && train.mode == TRAIN_MODE_MANUAL);
    tick(held);
    out = tick(held);
    TEST_ASSERT(train.speed == regular_speed() && train.direction == LOCONET_DIRECTION_FORWARD);
    TEST_ASSERT(train.functions & LIGHTS);
    now += 10 * 60 * SECOND_MS;
    tick(held);
    TEST_ASSERT(train.state != TRAIN_STALLED && train_moving(&train));
    TEST_ASSERT(train_learn_tick(&train, &learn, now).changed && learn.problem == TRAIN_LEARN_PROBLEM_TIMEOUT);
    TEST_ASSERT(train.state == TRAIN_STOPPED && !train.learning);
}

static void a_finished_lap_stops_the_train(void) {
    reset();
    train_learn_start(&train, &learn, now);
    tick(held);
    tick(held);
    const uint16_t loop[] = {7, 9, 30, 7, 9, 30, 7};
    for (uint8_t i = 0; i < 6; i++) {
        now += SECTION_MS;
        TEST_ASSERT(!train_learn_report(&train, &learn, loop[i], true, now).changed);
    }
    now += SECTION_MS;
    TEST_ASSERT(train_learn_report(&train, &learn, loop[6], true, now).changed);
    TEST_ASSERT(learn.state == TRAIN_LEARN_DONE && train.state == TRAIN_STOPPED && train.speed == 0);
}

static void stopping_or_driving_ends_learning(void) {
    reset();
    train_learn_start(&train, &learn, now);
    tick(held);
    train_stop(&train);
    TEST_ASSERT(train_learn_tick(&train, &learn, now).changed);
    TEST_ASSERT(learn.state == TRAIN_LEARN_FAILED && learn.problem == TRAIN_LEARN_PROBLEM_STOPPED);
    train_learn_start(&train, &learn, now);
    tick(held);
    drive_at(30);
    TEST_ASSERT(train_learn_tick(&train, &learn, now).changed && learn.problem == TRAIN_LEARN_PROBLEM_STOPPED);
    TEST_ASSERT(train.speed == 30);
}

static const Test tests[] = {
    {.name = "two laps record the second", .run = two_laps_record_the_second},
    {.name = "repeated reports of one section count once", .run = repeated_reports_of_one_section_count_once},
    {.name = "silence gives up", .run = silence_gives_up},
    {.name = "too many sections give up", .run = too_many_sections_give_up},
    {.name = "reports outside learning are ignored", .run = reports_outside_learning_are_ignored},
    {.name = "learning drives forward without stalling", .run = learning_drives_forward_without_stalling},
    {.name = "a finished lap stops the train", .run = a_finished_lap_stops_the_train},
    {.name = "stopping or driving ends learning", .run = stopping_or_driving_ends_learning},
};

const TestSuite train_learn_tests = {.name = "train learn", .tests = tests, .count = TEST_COUNT(tests)};
