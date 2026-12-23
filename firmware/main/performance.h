/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef PERFORMANCE_H
#define PERFORMANCE_H

#include "api_types.h"

/** @brief The heap's regions: all of it, what free, the least ever free and the largest free block. */
void performance_read_heap(ApiPerformance *out);

/** @brief The gateway's own heap by holder. */
void performance_read_holders(ApiPerformance *out);

/** @brief Every task with its core, stack and run time. */
void performance_read_tasks(ApiPerformance *out);

/** @brief The timed work, its longest runs read and started again. */
void performance_read_timings(ApiPerformance *out);

/** @brief The running app's partition and image, and each NVS partition's entries. */
void performance_read_flash(ApiPerformance *out);

#endif
