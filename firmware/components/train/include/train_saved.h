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

/** @brief How the settings are saved, and what stops read ones being used. */
extern const ApiCodecSaved train_saved;

#endif
