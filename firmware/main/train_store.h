/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_STORE_H
#define TRAIN_STORE_H

#include <stdbool.h>

#include "esp_err.h"
#include "train.h"

/** @brief Load the saved configuration, or the defaults. Returns whether one was saved. */
bool train_store_load(TrainConfig *out);

esp_err_t train_store_save(const TrainConfig *config);

#endif
