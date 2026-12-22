/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_DISCOVER_H
#define LIGHTS_DISCOVER_H

#include <stddef.h>

#include "api_types.h"

#define LIGHTS_DISCOVER_LIMIT 8
#define LIGHTS_DISCOVER_MS 2000

/**
 * @brief Ask the network for WLED controllers over mDNS (_wled._tcp), waiting up to LIGHTS_DISCOVER_MS.
 * @return How many were found, at most @p limit, written to @p out.
 */
size_t lights_discover(ApiLightsController *out, size_t limit);

#endif
