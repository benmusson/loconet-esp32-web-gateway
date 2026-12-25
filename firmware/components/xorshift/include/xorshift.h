/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef XORSHIFT_H
#define XORSHIFT_H

#include <stdint.h>

/** @brief A usable xorshift32 state for @p seed, which may be 0. */
uint32_t xorshift_seed(uint32_t seed);

/** @brief The next xorshift32 value, advancing @p state. */
uint32_t xorshift_next(uint32_t *state);

#endif
