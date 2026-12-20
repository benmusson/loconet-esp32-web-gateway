/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef JSON_THROTTLE_H
#define JSON_THROTTLE_H

#include "cJSON.h"
#include "throttle.h"

cJSON *json_throttle(const Throttle *throttle);

cJSON *json_throttles(const ThrottleTable *table);

#endif
