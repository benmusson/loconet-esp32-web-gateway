/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_CLOCK_H
#define LIGHTS_CLOCK_H

#include <stdbool.h>

#include "lights_moments.h"

/** @brief The uptime, the local date and minute, and today's local sunset at @p location when there is one. The
 * cloud cover is left unknown. */
void lights_clock_read(const ApiLightsLocation *location, LightsMomentsClock *out);

#endif
