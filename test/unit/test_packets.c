/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "messages.h"
#include "packets.h"
#include "test.h"

static Packets packets;

static void the_log_keeps_the_newest_packets_oldest_first(void) {
    packets_init(&packets);
    const LocoNetMessageRaw message = message_power_on();
    for (int i = 0; i < PACKETS_CAPACITY + 5; i++) {
        packets_add(&packets, &message, i);
    }
    TEST_ASSERT(packets.count == PACKETS_CAPACITY);
    TEST_ASSERT(packets_at(&packets, 0)->ts_ms == 5);
    TEST_ASSERT(packets_at(&packets, PACKETS_CAPACITY - 1)->ts_ms == PACKETS_CAPACITY + 4);
    TEST_ASSERT(packets_at(&packets, PACKETS_CAPACITY) == NULL);
}

static const Test tests[] = {
    {"the log keeps the newest packets, oldest first", the_log_keeps_the_newest_packets_oldest_first},
};

const TestSuite packets_tests = {"packets", tests, TEST_COUNT(tests)};
