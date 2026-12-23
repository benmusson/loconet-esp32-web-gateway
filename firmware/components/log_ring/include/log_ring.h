/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file log_ring.h
 * @brief Keeps the most recent log output in RAM, without colour codes, so it can be read over the network.
 */

#ifndef LOG_RING_H
#define LOG_RING_H

#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define LOG_RING_SIZE (8 * 1024)

/**
 * @brief Start copying log output. Call it first in app_main to keep the boot messages. Each line is formatted once
 *        into a buffer the copy keeps for itself, so logging adds little to the stack of the task that logs.
 */
void log_ring_start(void);

/**
 * @brief Copy the kept output, starting at a whole line once older output has been dropped.
 * @param out  At least LOG_RING_SIZE bytes.
 * @return The number of bytes copied.
 */
size_t log_ring_read(char *out);

#ifdef __cplusplus
}
#endif

#endif
