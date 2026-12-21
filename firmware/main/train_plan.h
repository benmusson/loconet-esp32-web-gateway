/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_PLAN_H
#define TRAIN_PLAN_H

#include "train.h"

/** @brief A usable xorshift32 state for @p seed, which may be 0. */
uint32_t train_random_seed(uint32_t seed);

/** @brief The next xorshift32 value, advancing @p state. */
uint32_t train_random_next(uint32_t *state);

/** @brief A random trip leaving from where @p previous ends. */
TrainTrip train_trip_after(const TrainConfig *config, uint32_t *random, const TrainTrip *previous);

/**
 * @brief Plan the timetable from where the train is. Empty when no zone is a station; one trip when finishing.
 * @param departing The train waits at a station, so the first trip leaves from it at once.
 */
void train_plan_build(Train *train, bool departing);

/** @brief Drop the trip just completed and add a new one at the end. */
void train_plan_advance(Train *train);

void train_plan_clear(Train *train);

#endif
