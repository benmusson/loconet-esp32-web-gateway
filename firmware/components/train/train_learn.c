/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_learn.h"

static void train_learn_fail(TrainLearn *const learn, const TrainLearnProblem problem) {
    learn->state = TRAIN_LEARN_FAILED;
    learn->problem = problem;
}

void train_learn_init(TrainLearn *const learn) {
    *learn = (TrainLearn){.state = TRAIN_LEARN_IDLE, .problem = TRAIN_LEARN_PROBLEM_NONE, .lap_ms = TRAIN_NO_TIME};
}

void train_learn_begin(TrainLearn *const learn, const int64_t silence_ms, const int64_t now_ms) {
    *learn = (TrainLearn){
        .state = TRAIN_LEARN_WARMING,
        .problem = TRAIN_LEARN_PROBLEM_NONE,
        .lap_ms = TRAIN_NO_TIME,
        .silence_ms = silence_ms,
        .deadline_ms = now_ms + silence_ms,
    };
}

bool train_learn_active(const TrainLearn *const learn) {
    return learn->state == TRAIN_LEARN_WARMING || learn->state == TRAIN_LEARN_MEASURING;
}

static void train_learn_clear(TrainLearn *const learn, const uint16_t address, const int64_t now_ms) {
    for (uint8_t i = learn->count; i > 0; i--) {
        TrainLearnSection *const section = &learn->sections[i - 1];
        if (section->address != address) continue;
        section->cleared_ms = now_ms - learn->lap_start_ms;
        return;
    }
}

static bool train_learn_record(TrainLearn *const learn, const uint16_t address, const int64_t now_ms) {
    if (learn->count >= TRAIN_LEARN_LIMIT) {
        train_learn_fail(learn, TRAIN_LEARN_PROBLEM_TOO_MANY);
        return true;
    }
    learn->sections[learn->count++] = (TrainLearnSection){
        .address = address,
        .entered_ms = now_ms - learn->lap_start_ms,
        .cleared_ms = TRAIN_NO_TIME,
    };
    return false;
}

static bool train_learn_lap_done(TrainLearn *const learn, const int64_t now_ms) {
    if (learn->state == TRAIN_LEARN_MEASURING) {
        learn->lap_ms = now_ms - learn->lap_start_ms;
        learn->state = TRAIN_LEARN_DONE;
        return true;
    }
    learn->state = TRAIN_LEARN_MEASURING;
    learn->seen = 1;
    learn->lap_start_ms = now_ms;
    return train_learn_record(learn, learn->first, now_ms);
}

static bool train_learn_enter(TrainLearn *const learn, const uint16_t address, const int64_t now_ms) {
    if (address == learn->latest) return false;
    learn->latest = address;
    learn->deadline_ms = now_ms + learn->silence_ms;
    if (learn->first == 0) learn->first = address;
    if (address == learn->first && learn->seen > 0) return train_learn_lap_done(learn, now_ms);
    learn->seen++;
    if (learn->state != TRAIN_LEARN_MEASURING || address == learn->first) return false;
    return train_learn_record(learn, address, now_ms);
}

bool train_learn_sensor(TrainLearn *const learn, const uint16_t address, const bool on, const int64_t now_ms) {
    if (!on) {
        if (learn->state == TRAIN_LEARN_MEASURING || learn->state == TRAIN_LEARN_DONE) {
            train_learn_clear(learn, address, now_ms);
        }
        return false;
    }
    return train_learn_active(learn) && train_learn_enter(learn, address, now_ms);
}

bool train_learn_expire(TrainLearn *const learn, const int64_t now_ms) {
    if (!train_learn_active(learn) || now_ms < learn->deadline_ms) return false;
    train_learn_fail(learn, TRAIN_LEARN_PROBLEM_TIMEOUT);
    return true;
}

void train_learn_cancel(TrainLearn *const learn) {
    if (train_learn_active(learn)) train_learn_fail(learn, TRAIN_LEARN_PROBLEM_STOPPED);
}
