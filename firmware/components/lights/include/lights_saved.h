/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_SAVED_H
#define LIGHTS_SAVED_H

#include <stdbool.h>

#include "api_codec.h"
#include "lights.h"

#define LIGHTS_SAVED_VERSION 2

/** @brief How the settings are saved, and what stops read ones being used. */
extern const ApiCodecSaved lights_saved;

#endif
