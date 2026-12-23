/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef WLED_DISCOVER_H
#define WLED_DISCOVER_H

#include <stddef.h>

#include "api_types.h"

#define WLED_DISCOVER_LIMIT 8
#define WLED_DISCOVER_MS 2000

/**
 * @brief Ask the network for WLED controllers over mDNS (_wled._tcp), waiting up to WLED_DISCOVER_MS.
 * @return How many were found, at most @p limit, written to @p out.
 */
size_t wled_discover(ApiLightsController *out, size_t limit);

#endif
