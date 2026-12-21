/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef STATUS_H
#define STATUS_H

#include <stdbool.h>
#include <stdint.h>

#include "api_types.h"

/** @brief The gateway's status, in the API's own type. */
typedef ApiStatus Status;

#define STATUS_TIME_SIZE sizeof(((ApiStatusSystem *)0)->time)

/** @brief The local date and time as YYYY-MM-DDTHH:MM:SS, when the clock is set, and how it was set. */
void status_read_clock(bool *has_time, char time[STATUS_TIME_SIZE], ApiClockSource *source);

/** @brief Gather the status. Don't call it with the gateway locked. */
void status_read(Status *out, uint32_t clients);

#endif
