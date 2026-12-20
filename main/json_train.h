/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef JSON_TRAIN_H
#define JSON_TRAIN_H

#include <stdbool.h>

#include "cJSON.h"
#include "train.h"

/** @param now_ms The time the countdown to departure is measured from. */
cJSON *json_train_status(const Train *train, int64_t now_ms);

cJSON *json_train_config(const TrainConfig *config);

cJSON *json_train_settings(bool saved, const TrainConfig *config);

/** @brief Parse a TrainConfig, checking every value. */
bool json_parse_train_config(const cJSON *body, TrainConfig *out);

bool json_parse_train_drive(const cJSON *body, TrainDriveRequest *out);

#endif
