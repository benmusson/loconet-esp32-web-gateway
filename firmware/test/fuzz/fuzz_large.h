/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef FUZZ_LARGE_H
#define FUZZ_LARGE_H

/** @brief Read 10 MB inputs, each in bounded time: leading spaces, endless nesting, an endless string and number. */
void fuzz_large_inputs(void);

#endif
