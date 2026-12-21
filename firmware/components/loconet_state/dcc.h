/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef DCC_H
#define DCC_H

#include <stdbool.h>
#include <stdint.h>

#include "loconet.h"

#define DCC_SHORT_ADDRESS_MAX 127
#define DCC_LONG_ADDRESS_MAX 10239

/** @brief The DCC function groups beyond what LocoNet slot messages carry. */
typedef enum DccFunctionGroup {
    DCC_FUNCTIONS_F9_F12 = 0,
    DCC_FUNCTIONS_F13_F20,
    DCC_FUNCTIONS_F21_F28,
} DccFunctionGroup;

/** @brief The LOCONET_FUNCTION() bits a group covers. */
uint32_t dcc_function_group_mask(DccFunctionGroup group);

/**
 * @brief Build the DCC function group packet for a loco, without the error byte.
 * @param address   1 to DCC_LONG_ADDRESS_MAX. 1 to 127 use the short form.
 * @param group     The function group.
 * @param functions The loco's functions as LOCONET_FUNCTION() bits. Bits outside @p group are ignored.
 * @param out       Receives the packet.
 * @return false when the address is 0 or too high.
 */
bool dcc_function_packet(
    uint16_t address,
    DccFunctionGroup group,
    uint32_t functions,
    LocoNetMessageImmediatePacket *out
);

#endif
