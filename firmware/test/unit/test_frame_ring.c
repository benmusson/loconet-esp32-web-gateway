/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "frame_ring.h"
#include "test.h"

#define RING_LIMIT 2048
#define RING_BYTES (3 * RING_LIMIT)
#define SMALL_FRAME 200
#define BURST 20

typedef struct Message {
    size_t size;
    int number;
} Message;

static _Alignas(4) uint8_t bytes[RING_BYTES];
static FrameRing ring;
static ApiCodecWriter writer;

static bool write_message(const void *const value, ApiCodecWriter *const out) {
    const Message *const message = value;
    char head[16];
    const int length = snprintf(head, sizeof(head), "%06d", message->number);
    api_codec_write_raw(out, head, (size_t)length);
    for (size_t i = (size_t)length; i < message->size; i++) api_codec_write_raw(out, "x", 1);
    return !out->failed;
}

static bool push(const int number, const size_t size) {
    const Message message = {.size = size, .number = number};
    return frame_ring_push(&ring, &writer, write_message, &message);
}

static bool pop_is(const int number, const size_t size) {
    const char *text = NULL;
    size_t length = 0;
    if (!frame_ring_peek(&ring, &text, &length)) return false;
    char head[16];
    snprintf(head, sizeof(head), "%06d", number);
    const bool same = length == size && strncmp(text, head, 6) == 0 && text[size - 1] == 'x';
    frame_ring_pop(&ring);
    return same;
}

static void reset(void) {
    frame_ring_init(&ring, bytes, sizeof(bytes), RING_LIMIT);
}

static void a_burst_of_small_frames_fits_in_order(void) {
    reset();
    for (int i = 0; i < BURST; i++) TEST_ASSERT(push(i, SMALL_FRAME));
    for (int i = 0; i < BURST; i++) TEST_ASSERT(pop_is(i, SMALL_FRAME));
    const char *text = NULL;
    size_t length = 0;
    TEST_ASSERT(!frame_ring_peek(&ring, &text, &length));
}

static void a_frame_that_misses_the_end_starts_at_the_front(void) {
    reset();
    for (int i = 0; i < 5; i++) TEST_ASSERT(push(i, 1000));
    TEST_ASSERT(pop_is(0, 1000) && pop_is(1, 1000));
    TEST_ASSERT(push(5, 1500));
    TEST_ASSERT(ring.head < ring.tail);
    for (int i = 2; i <= 5; i++) TEST_ASSERT(pop_is(i, i == 5 ? 1500 : 1000));
}

static void mixed_frames_come_out_in_order_however_they_wrap(void) {
    reset();
    int sizes[64];
    int next_in = 0;
    int next_out = 0;
    int wraps = 0;
    uint32_t random = 12345;
    for (int step = 0; step < 4000; step++) {
        random = random * 1103515245u + 12345u;
        const int size = 50 + (int)((random >> 8) % (RING_LIMIT - 50));
        const bool pushing = (random >> 4) % 3 != 0 && next_in - next_out < 64;
        if (pushing && push(next_in, (size_t)size)) {
            sizes[next_in % 64] = size;
            next_in++;
            wraps += ring.head < ring.tail;
        } else if (next_out < next_in) {
            TEST_ASSERT(pop_is(next_out, (size_t)sizes[next_out % 64]));
            next_out++;
        }
    }
    while (next_out < next_in) {
        TEST_ASSERT(pop_is(next_out, (size_t)sizes[next_out % 64]));
        next_out++;
    }
    TEST_ASSERT(wraps > 0);
}

static void a_frame_too_long_is_refused(void) {
    reset();
    TEST_ASSERT(!push(1, RING_LIMIT + 1));
    TEST_ASSERT(push(2, RING_LIMIT));
    TEST_ASSERT(pop_is(2, RING_LIMIT));
}

static void a_full_ring_refuses_and_keeps_what_it_has(void) {
    reset();
    int pushed = 0;
    while (push(pushed, SMALL_FRAME)) pushed++;
    TEST_ASSERT(pushed == RING_BYTES / (SMALL_FRAME + FRAME_RING_HEADER));
    TEST_ASSERT(pop_is(0, SMALL_FRAME));
    TEST_ASSERT(push(pushed, SMALL_FRAME));
    for (int i = 1; i <= pushed; i++) TEST_ASSERT(pop_is(i, SMALL_FRAME));
}

static void a_frame_waits_while_it_is_being_sent(void) {
    reset();
    TEST_ASSERT(push(1, RING_LIMIT));
    TEST_ASSERT(push(2, RING_LIMIT));
    TEST_ASSERT(push(3, RING_LIMIT - 64));
    const char *text = NULL;
    size_t length = 0;
    TEST_ASSERT(frame_ring_peek(&ring, &text, &length) && strncmp(text, "000001", 6) == 0);
    TEST_ASSERT(!push(4, SMALL_FRAME));
    TEST_ASSERT(strncmp(text, "000001", 6) == 0 && text[length - 1] == 'x');
}

static const Test tests[] = {
    {.name = "a burst of small frames fits in order", .run = a_burst_of_small_frames_fits_in_order},
    {.name = "a frame that misses the end starts at the front", .run = a_frame_that_misses_the_end_starts_at_the_front},
    {.name = "mixed frames come out in order however they wrap",
     .run = mixed_frames_come_out_in_order_however_they_wrap},
    {.name = "a frame too long is refused", .run = a_frame_too_long_is_refused},
    {.name = "a full ring refuses and keeps what it has", .run = a_full_ring_refuses_and_keeps_what_it_has},
    {.name = "a frame waits while it is being sent", .run = a_frame_waits_while_it_is_being_sent},
};

const TestSuite frame_ring_tests = {.name = "frame ring", .tests = tests, .count = TEST_COUNT(tests)};
