/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_LEARN_H
#define TRAIN_LEARN_H

#include <stdbool.h>
#include <stdint.h>

#include "train.h"

/** @brief The most sections one measured lap records, as the schema allows. */
#define TRAIN_LEARN_LIMIT ((uint8_t)(sizeof(((ApiTrainLearn *)0)->sections) / sizeof(ApiTrainLearnSection)))

typedef enum TrainLearnState {
    TRAIN_LEARN_IDLE = 0,
    /** @brief The first lap, until the first section to report is entered again. */
    TRAIN_LEARN_WARMING,
    /** @brief The second lap, recorded. */
    TRAIN_LEARN_MEASURING,
    TRAIN_LEARN_DONE,
    TRAIN_LEARN_FAILED,
} TrainLearnState;

typedef enum TrainLearnProblem {
    TRAIN_LEARN_PROBLEM_NONE = 0,
    TRAIN_LEARN_PROBLEM_TIMEOUT,
    TRAIN_LEARN_PROBLEM_STOPPED,
    TRAIN_LEARN_PROBLEM_TOO_MANY,
} TrainLearnProblem;

/** @brief One section of the measured lap, timed from the lap's start. cleared_ms is TRAIN_NO_TIME until clear. */
typedef struct TrainLearnSection {
    uint16_t address;
    int64_t entered_ms;
    int64_t cleared_ms;
} TrainLearnSection;

/** @brief Learning the track: which lap, what the measured lap recorded and when to give up. */
typedef struct TrainLearn {
    TrainLearnState state;
    TrainLearnProblem problem;
    /** @brief The first section entered, whose next entry ends a lap. 0 until one reports. */
    uint16_t first;
    /** @brief The section entered last, whose repeated reports are ignored. */
    uint16_t latest;
    /** @brief Sections entered in the current lap. */
    uint8_t seen;
    int64_t lap_start_ms;
    int64_t lap_ms;
    int64_t silence_ms;
    int64_t deadline_ms;
    uint8_t count;
    TrainLearnSection sections[TRAIN_LEARN_LIMIT];
} TrainLearn;

/** @brief Not learning, and nothing learned. */
void train_learn_init(TrainLearn *learn);

/** @brief Start learning from nothing. @param silence_ms How long without a section report before it gives up. */
void train_learn_begin(TrainLearn *learn, int64_t silence_ms, int64_t now_ms);

/** @brief A sensor report. @return True when it ended learning, done or failed. */
bool train_learn_sensor(TrainLearn *learn, uint16_t address, bool on, int64_t now_ms);

/** @brief Give up when no section has reported in time. @return True when it ended learning. */
bool train_learn_expire(TrainLearn *learn, int64_t now_ms);

/** @brief End learning because the train was stopped. */
void train_learn_cancel(TrainLearn *learn);

bool train_learn_active(const TrainLearn *learn);

/** @brief End the timetable and drive forward at regular speed with the lights on, learning as the train goes. */
TrainOutput train_learn_start(Train *train, TrainLearn *learn, int64_t now_ms);

/** @brief Pass a sensor report to learning; the train stops when learning ends. */
TrainOutput train_learn_report(Train *train, TrainLearn *learn, uint16_t address, bool on, int64_t now_ms);

/** @brief Stop the train when learning times out, and end learning when the train was stopped or driven by hand. */
TrainOutput train_learn_tick(Train *train, TrainLearn *learn, int64_t now_ms);

#endif
