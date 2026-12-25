/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file log_ring.h
 * @brief Keeps the most recent log output in RAM, without colour codes, so it can be read over the network.
 */

#ifndef LOG_RING_H
#define LOG_RING_H

#include <stdbool.h>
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

/** @brief Take @p size bytes of log output; false to stop. */
typedef bool (*LogRingEmit)(void *context, const char *text, size_t size);

/**
 * @brief Hand the kept output to @p emit a small piece at a time, starting at a whole line once older output has been
 *        dropped. Logging goes on meanwhile; output overwritten before it is reached is skipped. Returns false when
 *        @p emit stopped.
 */
bool log_ring_stream(LogRingEmit emit, void *context);

#ifdef __cplusplus
}
#endif

#endif
