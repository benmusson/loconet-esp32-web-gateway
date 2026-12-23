/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef OUTBOUND_HTTP_H
#define OUTBOUND_HTTP_H

#include <stddef.h>

#include "esp_err.h"
#include "lights.h"

/** @brief The lights the task works for: their lock, and how to tell every client they changed. */
typedef struct OutboundLights {
    Lights *(*lock)(void);
    void (*unlock)(void);
    void (*publish)(void);
} OutboundLights;

/**
 * @brief Start the task for the gateway's outgoing network: it keeps the WebSocket link to the WLED board, greets it,
 *        sends the segments the lights mark pending and reads the weather the schedule asks for.
 */
esp_err_t outbound_http_start(const OutboundLights *lights, const char *name, size_t stack);

/** @brief Wake the task: there is something to send or a reading to make. Any task may call it. */
void outbound_http_wake(void);

#endif
