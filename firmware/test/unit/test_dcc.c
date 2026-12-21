/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "dcc.h"
#include "test.h"

static bool packet_is(
    const LocoNetMessageImmediatePacket *const packet,
    const uint8_t *const bytes,
    const uint8_t size
) {
    return packet->size == size && memcmp(packet->packet, bytes, size) == 0;
}

static void a_short_address_uses_one_byte(void) {
    LocoNetMessageImmediatePacket packet;
    const uint32_t functions = LOCONET_FUNCTION(9) | LOCONET_FUNCTION(12) | LOCONET_FUNCTION(13);
    TEST_ASSERT(dcc_function_packet(3, DCC_FUNCTIONS_F9_F12, functions, &packet));
    const uint8_t expected[] = {0x03, 0xA9};
    TEST_ASSERT(packet_is(&packet, expected, sizeof(expected)));
}

static void a_long_address_uses_two_bytes(void) {
    LocoNetMessageImmediatePacket packet;
    TEST_ASSERT(dcc_function_packet(1234, DCC_FUNCTIONS_F13_F20, LOCONET_FUNCTION(13) | LOCONET_FUNCTION(20), &packet));
    const uint8_t expected[] = {0xC4, 0xD2, 0xDE, 0x81};
    TEST_ASSERT(packet_is(&packet, expected, sizeof(expected)));
}

static void f21_to_f28_use_their_own_instruction(void) {
    LocoNetMessageImmediatePacket packet;
    TEST_ASSERT(dcc_function_packet(128, DCC_FUNCTIONS_F21_F28, LOCONET_FUNCTION(28), &packet));
    const uint8_t expected[] = {0xC0, 0x80, 0xDF, 0x80};
    TEST_ASSERT(packet_is(&packet, expected, sizeof(expected)));
}

static void address_zero_has_no_dcc_packet(void) {
    LocoNetMessageImmediatePacket packet;
    TEST_ASSERT(!dcc_function_packet(0, DCC_FUNCTIONS_F9_F12, 0, &packet));
    TEST_ASSERT(!dcc_function_packet(DCC_LONG_ADDRESS_MAX + 1, DCC_FUNCTIONS_F9_F12, 0, &packet));
}

static const Test tests[] = {
    {"a short address uses one byte", a_short_address_uses_one_byte},
    {"a long address uses two bytes", a_long_address_uses_two_bytes},
    {"F21 to F28 use their own instruction", f21_to_f28_use_their_own_instruction},
    {"address 0 has no DCC packet", address_zero_has_no_dcc_packet},
};

const TestSuite dcc_tests = {"dcc", tests, TEST_COUNT(tests)};
