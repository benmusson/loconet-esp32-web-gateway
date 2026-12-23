/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_FOUND_H
#define API_FOUND_H

#include <stdbool.h>
#include <stdint.h>

#include "gateway_state.h"

/** @brief Map the entry @p key names into @p out; false when the gateway has none. */
typedef bool (*ApiFind)(GatewayState *state, uint16_t key, void *out);

/** @brief Run @p find under the gateway lock, so one entry is looked up and mapped in one hold of it. */
bool api_found(ApiFind find, uint16_t key, void *out);

#endif
