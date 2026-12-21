/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LOCO_FUNCTIONS_H
#define LOCO_FUNCTIONS_H

#include <stdint.h>

#include "loconet.h"

/** @brief The functions OPC_LOCO_DIRF carries. */
#define LOCO_FUNCTIONS_F0_F4                                                                                           \
    (LOCONET_FUNCTION(0) | LOCONET_FUNCTION(1) | LOCONET_FUNCTION(2) | LOCONET_FUNCTION(3) | LOCONET_FUNCTION(4))

/** @brief The functions OPC_LOCO_SND carries. */
#define LOCO_FUNCTIONS_F5_F8 (LOCONET_FUNCTION(5) | LOCONET_FUNCTION(6) | LOCONET_FUNCTION(7) | LOCONET_FUNCTION(8))

/** @brief The functions a slot read carries. */
#define LOCO_FUNCTIONS_F0_F8 (LOCO_FUNCTIONS_F0_F4 | LOCO_FUNCTIONS_F5_F8)

/** @brief The functions OPC_LOCO_F912 carries. */
#define LOCO_FUNCTIONS_F9_F12 (LOCONET_FUNCTION(9) | LOCONET_FUNCTION(10) | LOCONET_FUNCTION(11) | LOCONET_FUNCTION(12))

/** @brief @p functions with the bits in @p mask taken from @p values. */
static inline uint32_t loco_functions_replace(const uint32_t functions, const uint32_t mask, const uint32_t values) {
    return (functions & ~mask) | (values & mask);
}

#endif
