/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_lock.h"

#include <stddef.h>

void api_map_take(const ApiMapLock *const lock) {
    if (lock) lock->take();
}

void api_map_give(const ApiMapLock *const lock) {
    if (lock) lock->give();
}

bool api_map_locked(const ApiMapLock *const lock, const ApiMapAt at, void *const cursor, void *const out) {
    api_map_take(lock);
    const bool found = at(cursor, out);
    api_map_give(lock);
    return found;
}
