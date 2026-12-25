/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_found.h"

#include "gateway.h"

bool api_found(const ApiFind find, const uint16_t key, void *const out) {
    const bool found = find(gateway_lock(), key, out);
    gateway_unlock();
    return found;
}
