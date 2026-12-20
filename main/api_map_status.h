/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_MAP_STATUS_H
#define API_MAP_STATUS_H

#include "api_types.h"
#include "status.h"

/** @brief Map the status. Its strings point into @p status, which must outlive @p out. */
void api_map_status(const Status *status, ApiStatus *out);

#endif
