/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_lock.h"

#include <stddef.h>

void api_map_take(const ApiMapLock *const lock) {
    if (lock) lock->take();
}

void api_map_give(const ApiMapLock *const lock) {
    if (lock) lock->give();
}
