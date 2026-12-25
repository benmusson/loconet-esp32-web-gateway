/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef CONFORMANCE_VALUES_H
#define CONFORMANCE_VALUES_H

#include <stdbool.h>

#include "cJSON.h"
#include "lights.h"
#include "train.h"

/** @brief A train configuration: the schema's defaults with @p patch merged in. NULL @p patch gives the defaults. */
bool conformance_train_config_of(const cJSON *patch, TrainConfig *out);

/** @brief "forward" or "reverse". */
LocoNetDirection conformance_direction(const cJSON *text);

/** @brief The lights settings with @p patch merged into their defaults, and the houses @p houses lists. */
bool conformance_lights_config_of(const cJSON *patch, const cJSON *houses, LightsConfig *out);

#endif
