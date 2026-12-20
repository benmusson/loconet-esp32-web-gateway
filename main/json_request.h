/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef JSON_REQUEST_H
#define JSON_REQUEST_H

#include <stdbool.h>
#include <stdint.h>

#include "cJSON.h"
#include "layout.h"
#include "throttle.h"

bool json_parse_power(const cJSON *body, LayoutPowerState *out);

bool json_parse_switch_direction(const cJSON *body, LocoNetSwitchDirection *out);

bool json_parse_acquire(const cJSON *body, uint16_t *address, bool *steal);

bool json_parse_drive(const cJSON *body, ThrottleDrive *out);

#endif
