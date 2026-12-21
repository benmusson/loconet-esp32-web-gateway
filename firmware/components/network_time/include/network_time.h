/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file network_time.h
 * @brief The wall clock in a POSIX time zone, set by an NTP server or by hand. Whether to use network time, and which
 *        server, is kept in NVS.
 */

#ifndef NETWORK_TIME_H
#define NETWORK_TIME_H

#include <stdbool.h>
#include <stdint.h>
#include <time.h>

#include "esp_err.h"

#ifdef __cplusplus
extern "C" {
#endif

#define NETWORK_TIME_SERVER_SIZE 64

typedef enum NetworkTimeSource {
    NETWORK_TIME_UNSET = 0,
    NETWORK_TIME_NETWORK,
    NETWORK_TIME_MANUAL,
} NetworkTimeSource;

typedef struct NetworkTimeSettings {
    /** @brief Set the clock from the server. */
    bool network;
    char server[NETWORK_TIME_SERVER_SIZE];
} NetworkTimeSettings;

/**
 * @brief Load the saved settings and, when network time is on, start syncing with the server. The netif layer must be
 *        up; syncing starts once a network is joined.
 */
esp_err_t network_time_start(void);

/** @brief Save @p settings and apply them at once: network time starts, stops or switches server. */
esp_err_t network_time_configure(const NetworkTimeSettings *settings);

void network_time_settings(NetworkTimeSettings *out);

/** @brief Set the clock by hand to @p unix_ms, milliseconds since 1970-01-01 UTC. */
esp_err_t network_time_set(int64_t unix_ms);

/** @brief How the clock was last set. Unset until a server or a person sets it. */
NetworkTimeSource network_time_source(void);

/** @brief Use @p time_zone, a POSIX TZ string such as "CST6CDT,M3.2.0,M11.1.0", for local time. */
void network_time_set_zone(const char *time_zone);

/** @brief The local time, or false while the clock is unset. */
bool network_time_local(struct tm *out);

#ifdef __cplusplus
}
#endif

#endif
