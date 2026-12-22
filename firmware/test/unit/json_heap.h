/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_JSON_HEAP_H
#define GATEWAY_JSON_HEAP_H

#include <stddef.h>

/** @brief The most JSON tree a streamed layout may hold at once, in bytes: about one item's, never the whole layout. */
#define JSON_HEAP_ITEM_MOST 8192

/** @brief Count cJSON's allocations from now on, from zero. */
void json_heap_watch(void);

/** @brief Go back to cJSON's own allocator. */
void json_heap_stop(void);

/** @brief The most bytes cJSON held at once since json_heap_watch(). */
size_t json_heap_peak(void);

/** @brief The bytes cJSON holds now. */
size_t json_heap_live(void);

#endif
