/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "frame_ring.h"

#include <string.h>

#define FRAME_RING_WRAP UINT32_MAX
#define FRAME_RING_ALIGN 4

typedef struct FrameRingRoom {
    size_t at;
    size_t size;
} FrameRingRoom;

void frame_ring_init(FrameRing *const ring, uint8_t *const bytes, const size_t size, const size_t limit) {
    *ring = (FrameRing){.bytes = bytes, .size = size, .limit = limit, .head = 0, .tail = 0, .frames = 0};
}

static size_t frame_ring_aligned(const size_t size) {
    return (size + FRAME_RING_ALIGN - 1) & ~(size_t)(FRAME_RING_ALIGN - 1);
}

static uint32_t frame_ring_header(const FrameRing *const ring, const size_t at) {
    uint32_t header;
    memcpy(&header, &ring->bytes[at], sizeof(header));
    return header;
}

static void frame_ring_set_header(FrameRing *const ring, const size_t at, const uint32_t header) {
    memcpy(&ring->bytes[at], &header, sizeof(header));
}

static FrameRingRoom frame_ring_room_at_head(const FrameRing *const ring) {
    if (ring->frames == 0) return (FrameRingRoom){.at = 0, .size = ring->size};
    if (ring->head > ring->tail) return (FrameRingRoom){.at = ring->head, .size = ring->size - ring->head};
    if (ring->head < ring->tail) return (FrameRingRoom){.at = ring->head, .size = ring->tail - ring->head};
    return (FrameRingRoom){.at = ring->head, .size = 0};
}

static bool frame_ring_can_wrap(const FrameRing *const ring) {
    return ring->frames > 0 && ring->head > ring->tail;
}

static size_t frame_ring_limit_in(const FrameRing *const ring, const FrameRingRoom room) {
    if (room.size <= FRAME_RING_HEADER) return 0;
    const size_t space = room.size - FRAME_RING_HEADER;
    return space < ring->limit ? space : ring->limit;
}

static bool frame_ring_fill(
    FrameRing *const ring,
    const FrameRingRoom room,
    ApiCodecWriter *const writer,
    const ApiCodecWrite write,
    const void *const value
) {
    const size_t limit = frame_ring_limit_in(ring, room);
    if (limit == 0) return false;
    size_t length = 0;
    char *const text = (char *)&ring->bytes[room.at + FRAME_RING_HEADER];
    if (!api_codec_fill(writer, write, value, text, limit, &length)) return false;
    frame_ring_set_header(ring, room.at, (uint32_t)length);
    ring->head = room.at + frame_ring_aligned(FRAME_RING_HEADER + length);
    ring->frames++;
    return true;
}

static void frame_ring_mark_wrap(FrameRing *const ring) {
    if (ring->size - ring->head >= FRAME_RING_HEADER) frame_ring_set_header(ring, ring->head, FRAME_RING_WRAP);
}

bool frame_ring_push(
    FrameRing *const ring,
    ApiCodecWriter *const writer,
    const ApiCodecWrite write,
    const void *const value
) {
    if (ring->frames == 0) ring->head = ring->tail = 0;
    const FrameRingRoom room = frame_ring_room_at_head(ring);
    if (frame_ring_fill(ring, room, writer, write, value)) return true;
    const bool shorter = frame_ring_limit_in(ring, room) < ring->limit;
    if (!shorter || !frame_ring_can_wrap(ring)) return false;
    frame_ring_mark_wrap(ring);
    const FrameRingRoom front = {.at = 0, .size = ring->tail};
    return frame_ring_fill(ring, front, writer, write, value);
}

static void frame_ring_skip_wrap(FrameRing *const ring) {
    const bool at_end = ring->size - ring->tail < FRAME_RING_HEADER;
    if (at_end || frame_ring_header(ring, ring->tail) == FRAME_RING_WRAP) ring->tail = 0;
}

bool frame_ring_peek(FrameRing *const ring, const char **const text, size_t *const size) {
    if (ring->frames == 0) return false;
    frame_ring_skip_wrap(ring);
    *size = frame_ring_header(ring, ring->tail);
    *text = (const char *)&ring->bytes[ring->tail + FRAME_RING_HEADER];
    return true;
}

void frame_ring_pop(FrameRing *const ring) {
    if (ring->frames == 0) return;
    frame_ring_skip_wrap(ring);
    ring->tail += frame_ring_aligned(FRAME_RING_HEADER + frame_ring_header(ring, ring->tail));
    ring->frames--;
    if (ring->frames == 0) ring->head = ring->tail = 0;
}
