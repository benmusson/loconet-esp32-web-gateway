/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef TRAIN_SAVED_H
#define TRAIN_SAVED_H

#include <stdbool.h>

#include "api_codec.h"
#include "train.h"

/**
 * @brief The shape of the saved settings. 1 is the shape before the timetable, which had no version; 2 had guest
 *        mode; 3 had one time for every day as hours.open and hours.close, and the loco and its lights function at
 *        the top.
 */
#define TRAIN_SAVED_VERSION 4

/** @brief How the settings are saved. */
extern const ApiCodecSaved train_saved;

/** @brief Whether read settings can be used; @p error says why not. */
bool train_saved_check(const TrainConfig *config, ApiError *error);

/**
 * @brief Read saved settings written by this or an older version. A missing value takes the default the API schema
 *        gives it; a value an older shape kept elsewhere is left at its default.
 * @param error Receives why the settings can't be used.
 */
bool train_saved_parse(const char *text, TrainConfig *out, ApiError *error);

/** @brief The settings as JSON text, with their version. The caller frees it; NULL when out of memory. */
char *train_saved_print(const TrainConfig *config);

#endif
