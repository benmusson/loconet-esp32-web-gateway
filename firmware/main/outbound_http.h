/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef OUTBOUND_HTTP_H
#define OUTBOUND_HTTP_H

#include "esp_err.h"

/**
 * @brief Start the task for the gateway's outgoing network: it keeps the WebSocket link to the WLED board, greets it,
 *        sends the segments the lights mark pending and reads the weather the schedule asks for.
 */
esp_err_t outbound_http_start(void);

/** @brief Wake the task: there is something to send or a reading to make. Any task may call it. */
void outbound_http_wake(void);

#endif
