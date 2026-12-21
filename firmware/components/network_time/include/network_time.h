/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file network_time.h
 * @brief Wall-clock time from NTP, in a POSIX time zone.
 */

#ifndef NETWORK_TIME_H
#define NETWORK_TIME_H

#include <stdbool.h>
#include <time.h>

#include "esp_err.h"

#ifdef __cplusplus
extern "C" {
#endif

/** @brief Start syncing with pool.ntp.org. The netif layer must be up; syncing starts once a network is joined. */
esp_err_t network_time_start(void);

/** @brief Use @p time_zone, a POSIX TZ string such as "CST6CDT,M3.2.0,M11.1.0", for local time. */
void network_time_set_zone(const char *time_zone);

/** @brief The local time, or false before the first sync. */
bool network_time_local(struct tm *out);

#ifdef __cplusplus
}
#endif

#endif
