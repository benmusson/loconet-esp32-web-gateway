/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "dcc.h"

#define DCC_LONG_ADDRESS_PREFIX 0xC0
#define DCC_INSTRUCTION_F9_F12 0xA0
#define DCC_INSTRUCTION_F13_F20 0xDE
#define DCC_INSTRUCTION_F21_F28 0xDF
#define DCC_FUNCTION_REPEAT 4

typedef struct DccGroup {
    uint8_t first;
    uint8_t count;
} DccGroup;

static const DccGroup dcc_groups[] = {
    [DCC_FUNCTIONS_F9_F12] = {.first = 9, .count = 4},
    [DCC_FUNCTIONS_F13_F20] = {.first = 13, .count = 8},
    [DCC_FUNCTIONS_F21_F28] = {.first = 21, .count = 8},
};

uint32_t dcc_function_group_mask(const DccFunctionGroup group) {
    const DccGroup *const range = &dcc_groups[group];
    return (((uint32_t)1 << range->count) - 1) << range->first;
}

static uint8_t dcc_function_bits(const DccFunctionGroup group, const uint32_t functions) {
    return (uint8_t)((functions & dcc_function_group_mask(group)) >> dcc_groups[group].first);
}

static uint8_t dcc_append_address(const uint16_t address, uint8_t *const out) {
    if (address <= DCC_SHORT_ADDRESS_MAX) {
        out[0] = (uint8_t)address;
        return 1;
    }
    out[0] = (uint8_t)(DCC_LONG_ADDRESS_PREFIX | (address >> 8));
    out[1] = (uint8_t)(address & 0xFF);
    return 2;
}

static uint8_t dcc_append_instruction(const DccFunctionGroup group, const uint8_t bits, uint8_t *const out) {
    if (group == DCC_FUNCTIONS_F9_F12) {
        out[0] = DCC_INSTRUCTION_F9_F12 | bits;
        return 1;
    }
    out[0] = group == DCC_FUNCTIONS_F13_F20 ? DCC_INSTRUCTION_F13_F20 : DCC_INSTRUCTION_F21_F28;
    out[1] = bits;
    return 2;
}

bool dcc_function_packet(
    const uint16_t address,
    const DccFunctionGroup group,
    const uint32_t functions,
    LocoNetMessageImmediatePacket *const out
) {
    if (address == 0 || address > DCC_LONG_ADDRESS_MAX) {
        return false;
    }
    *out = (LocoNetMessageImmediatePacket){.repeat = DCC_FUNCTION_REPEAT};
    out->size = dcc_append_address(address, out->packet);
    out->size += dcc_append_instruction(group, dcc_function_bits(group, functions), &out->packet[out->size]);
    return true;
}
