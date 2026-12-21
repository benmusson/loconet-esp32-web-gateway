/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef NETWORK_TIME_STORE_H
#define NETWORK_TIME_STORE_H

#include "network_time.h"

/** @brief The saved settings, or network time from pool.ntp.org when none are saved. */
void network_time_store_load(NetworkTimeSettings *out);

esp_err_t network_time_store_save(const NetworkTimeSettings *settings);

#endif
