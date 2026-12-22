/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_PRIVATE_H
#define LIGHTS_PRIVATE_H

#include "lights.h"

int lights_house_index(const LightsConfig *config, uint16_t building);

/** @brief Mark what segment @p id has to send, with @p fade in tenths of a second. Nothing while disconnected. */
void lights_mark_fade(Lights *lights, uint8_t id, uint8_t pending, uint8_t fade);

void lights_mark(Lights *lights, uint8_t id, uint8_t pending);

/** @brief Today's moments for the status. */
void lights_sky(const Lights *lights, ApiLightsSky *out);

#endif
