/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "messages.h"
#include "packets.h"
#include "test.h"

static Packets packets;
static Packet packet;

static void the_log_keeps_the_newest_packets_oldest_first(void) {
    packets_init(&packets);
    const LocoNetMessageRaw message = message_power_on();
    for (int i = 0; i < PACKETS_CAPACITY + 5; i++) packets_add(&packets, &message, i);
    TEST_ASSERT(packets.count == PACKETS_CAPACITY);
    TEST_ASSERT(packets_at(&packets, 0, &packet) && packet.ts_ms == 5);
    TEST_ASSERT(packets_at(&packets, PACKETS_CAPACITY - 1, &packet) && packet.ts_ms == PACKETS_CAPACITY + 4);
    TEST_ASSERT(!packets_at(&packets, PACKETS_CAPACITY, &packet));
}

static void long_messages_come_back_whole_across_the_ring(void) {
    packets_init(&packets);
    LocoNetMessageRaw message = {.size = 100};
    for (int i = 0; i < 40; i++) {
        for (uint8_t b = 0; b < message.size; b++) message.data[b] = (uint8_t)(i + b);
        packets_add(&packets, &message, i);
    }
    TEST_ASSERT(packets.count == PACKETS_BYTES / 100 && packets.used <= PACKETS_BYTES);
    TEST_ASSERT(packets_at(&packets, packets.count - 1, &packet) && packet.ts_ms == 39 && packet.message.size == 100);
    TEST_ASSERT(packet.message.data[0] == 39 && packet.message.data[99] == (uint8_t)(39 + 99));
    TEST_ASSERT(packets_at(&packets, 0, &packet) && packet.message.data[50] == (uint8_t)(packet.ts_ms + 50));
}

static const Test tests[] = {
    {"the log keeps the newest packets, oldest first", the_log_keeps_the_newest_packets_oldest_first},
    {"long messages come back whole across the ring", long_messages_come_back_whole_across_the_ring},
};

const TestSuite packets_tests = {"packets", tests, TEST_COUNT(tests)};
