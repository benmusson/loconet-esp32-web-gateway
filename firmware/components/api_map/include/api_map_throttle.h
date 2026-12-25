/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_THROTTLE_H
#define API_MAP_THROTTLE_H

#include <stddef.h>

#include "api_map_lock.h"
#include "api_types.h"
#include "throttle.h"

typedef struct ApiMapThrottleCursor {
    const ThrottleTable *table;
    const ApiMapLock *lock;
    size_t next;
} ApiMapThrottleCursor;

void api_map_throttle(const Throttle *throttle, ApiThrottle *out);

/** @brief The throttles in use, each read under @p lock, encoded from @p cursor, which must outlive the list. */
ApiThrottleList api_map_throttles(ApiMapThrottleCursor *cursor, const ThrottleTable *table, const ApiMapLock *lock);

ThrottleDrive api_map_throttle_drive(const ApiDriveThrottleBody *body);

/** @brief The F0 to F28 booleans of a function bit mask. */
void api_map_functions(uint32_t functions, bool out[THROTTLE_FUNCTION_COUNT]);

#endif
