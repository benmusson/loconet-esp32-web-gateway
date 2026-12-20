/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_ESTIMATE_H
#define TRAIN_ESTIMATE_H

#include "train.h"

/** @brief When a planned trip departs and arrives, in milliseconds from now, or TRAIN_NO_TIME when unknown. */
typedef struct TrainTripTimes {
    int64_t departs_in_ms;
    int64_t arrives_in_ms;
} TrainTripTimes;

/**
 * @brief Estimate each trip of the plan from the zone crossing averages. A zone not timed yet counts as the mean of
 *        those that are; with none timed, or once one trip is unknown, the times are unknown.
 * @param out Receives plan_count entries.
 */
void train_estimate_plan(const Train *train, int64_t now_ms, TrainTripTimes *out);

#endif
