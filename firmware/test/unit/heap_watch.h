/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef HEAP_WATCH_H
#define HEAP_WATCH_H

#include <stddef.h>

/** @brief Start counting the calls the code under test makes to malloc, calloc and realloc. */
void heap_watch_start(void);

/** @brief Stop counting; returns how many calls there were. */
size_t heap_watch_stop(void);

#endif
