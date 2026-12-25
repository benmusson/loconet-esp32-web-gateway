/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef WLED_BOARD_H
#define WLED_BOARD_H

#include <stdbool.h>

#include "api_types.h"

/** @brief Read the body of GET /json/info: the version, the LED count and the most segments, 32 when it doesn't say. */
bool wled_board_parse(const char *text, ApiLightsBoard *out);

#endif
