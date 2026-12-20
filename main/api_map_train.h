/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_TRAIN_H
#define API_MAP_TRAIN_H

#include "api_types.h"
#include "train.h"

/** @param now_ms The time departures and arrivals are counted from. */
void api_map_train_status(const Train *train, int64_t now_ms, ApiTrainStatus *out);

void api_map_train_config(const TrainConfig *config, ApiTrainConfig *out);

/** @brief The configuration a decoded ApiTrainConfig describes. Domain rules, such as unique sensors, aren't checked.
 */
void api_map_train_config_from_wire(const ApiTrainConfig *wire, TrainConfig *out);

TrainDriveRequest api_map_train_drive(const ApiTrainDrive *body);

#endif
