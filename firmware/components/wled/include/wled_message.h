/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file wled_message.h
 * @brief A WLED JSON state message setting segments: {"on":true,"tt":fade,"seg":[...]}, with as many segments as fit.
 */

#ifndef WLED_MESSAGE_H
#define WLED_MESSAGE_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "api_codec.h"

#define WLED_MESSAGE_LIMIT 1428
#define WLED_COLOR_LIMIT 4

/** @brief A segment's brightness, colour, effect and effect speed. */
typedef struct WledLook {
    uint8_t brightness;
    uint8_t color[WLED_COLOR_LIMIT];
    size_t color_count;
    int effect;
    uint8_t speed;
} WledLook;

/** @brief One segment to set: cleared, or any of its bounds, switch and look. */
typedef struct WledSegment {
    uint8_t id;
    bool clear;
    bool has_bounds;
    uint16_t start;
    uint16_t stop;
    bool has_on;
    bool on;
    bool has_look;
    WledLook look;
} WledSegment;

/** @brief Where the segments come from: @c next gives them in order; @c sent says the last one given fits. */
typedef struct WledSegments {
    bool (*next)(void *context, WledSegment *out);
    void (*sent)(void *context);
    void *context;
} WledSegments;

/**
 * @brief Write the message for the segments @p segments gives, in order, until one doesn't fit in WLED_MESSAGE_LIMIT
 *        bytes and @p size - 1. That one and the rest are left to the next message.
 * @return Its length, or 0 when no segment was given or none fits.
 */
size_t wled_message(uint8_t fade, const WledSegments *segments, char *out, size_t size);

#endif
