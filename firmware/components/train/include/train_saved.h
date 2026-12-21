/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_SAVED_H
#define TRAIN_SAVED_H

#include <stdbool.h>

#include "api_codec.h"
#include "cJSON.h"
#include "train.h"

/**
 * @brief The shape of the saved settings. 1 is the shape before the timetable, which had no version; 2 had guest
 *        mode; 3 had one time for every day as hours.open and hours.close, and the loco and its lights function at
 *        the top.
 */
#define TRAIN_SAVED_VERSION 4

/**
 * @brief Read saved settings written by this or an older version. Older shapes are migrated, and a missing value
 *        takes the default the API schema gives it.
 * @param error Receives why the settings can't be used.
 */
bool train_saved_parse(const char *text, TrainConfig *out, ApiError *error);

/** @brief The settings as JSON text, with their version. The caller frees it; NULL when out of memory. */
char *train_saved_print(const TrainConfig *config);

/** @brief Bring saved settings of any known version to the current shape. False for a version this firmware doesn't
 * know. */
bool train_saved_migrate(cJSON *json, ApiError *error);

#endif
