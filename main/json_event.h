/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef JSON_EVENT_H
#define JSON_EVENT_H

#include "cJSON.h"
#include "gateway_state.h"
#include "status.h"

/** @brief An event object of @p type carrying @p item under @p field. Takes ownership of @p item. */
cJSON *json_event(const char *type, const char *field, cJSON *item);

/** @brief The first message on /api/events: the whole gateway state. */
cJSON *json_snapshot(const GatewayState *state, const Status *status, int64_t ts_ms);

#endif
