/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef JSON_STATUS_H
#define JSON_STATUS_H

#include "cJSON.h"
#include "status.h"

cJSON *json_status(const Status *status);

#endif
