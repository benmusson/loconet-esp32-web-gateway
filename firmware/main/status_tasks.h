/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef STATUS_TASKS_H
#define STATUS_TASKS_H

#include "api_types.h"

/** @brief The gateway's known tasks that are running, each with the least stack it has had left. */
void status_read_tasks(ApiStatusSystem *out);

#endif
