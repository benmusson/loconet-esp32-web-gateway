/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef STATUS_H
#define STATUS_H

#include <stdint.h>

#include "api_types.h"

/** @brief The gateway's status, in the API's own type. */
typedef ApiStatus Status;

/** @brief Gather the status. Don't call it with the gateway locked. */
void status_read(Status *out, uint32_t clients);

#endif
