/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_TRAIN_H
#define API_MAP_TRAIN_H

#include "api_types.h"
#include "train.h"
#include "train_learn.h"

/** @param now_ms The time departures and arrivals are counted from. */
void api_map_train_status(const Train *train, int64_t now_ms, ApiTrainStatus *out);

TrainDriveRequest api_map_train_drive(const ApiTrainDrive *body);

void api_map_train_learn(const TrainLearn *learn, ApiTrainLearn *out);

#endif
