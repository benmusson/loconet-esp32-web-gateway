/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_LOCK_H
#define API_MAP_LOCK_H

/**
 * @brief How a list reads a table another task changes: each entry is copied between @c take and @c give, so the
 *        lock is held only while one entry is copied and never while the reply is sent. NULL for a table no one
 *        else changes.
 */
typedef struct ApiMapLock {
    void (*take)(void);
    void (*give)(void);
} ApiMapLock;

/** @brief Take @p lock, if there is one. */
void api_map_take(const ApiMapLock *lock);

/** @brief Give @p lock back, if there is one. */
void api_map_give(const ApiMapLock *lock);

#endif
