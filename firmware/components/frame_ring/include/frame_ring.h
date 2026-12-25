/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file frame_ring.h
 * @brief Encoded messages of any length up to a limit, packed one after another in a fixed buffer and taken out in the
 *        order they went in. A message is written straight into the buffer; one that would run past the end starts
 *        again at the front.
 */

#ifndef FRAME_RING_H
#define FRAME_RING_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "api_codec.h"

/** @brief The bytes each message carries in front of its text. */
#define FRAME_RING_HEADER 4

typedef struct FrameRing {
    uint8_t *bytes;
    size_t size;
    size_t limit;
    size_t head;
    size_t tail;
    size_t frames;
} FrameRing;

/** @brief Use @p size bytes at @p bytes, 4-byte aligned, for messages of at most @p limit bytes each. */
void frame_ring_init(FrameRing *ring, uint8_t *bytes, size_t size, size_t limit);

/** @brief Write what @p write writes of @p value as the newest message. False when it is too long or there is no room.
 */
bool frame_ring_push(FrameRing *ring, ApiCodecWriter *writer, ApiCodecWrite write, const void *value);

/** @brief The oldest message, left in place until frame_ring_pop(). False when there is none. */
bool frame_ring_peek(FrameRing *ring, const char **text, size_t *size);

/** @brief Let go of the oldest message, so its room can be used again. */
void frame_ring_pop(FrameRing *ring);

#endif
