/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_LIGHTS_PRIVATE_H
#define GATEWAY_LIGHTS_PRIVATE_H

#include "esp_err.h"
#include "lights.h"

/** @brief Lock the lights. Hold the lock briefly and never across network I/O. */
Lights *gateway_lights_lock(void);

void gateway_lights_unlock(void);

/** @brief Send the lights status to every client as a lights event. */
void gateway_lights_publish(void);

/**
 * @brief Start the lights' network task, which keeps the link to the WLED board, sends what is pending, reconnects,
 *        runs the moments and reads the weather.
 */
esp_err_t gateway_lights_net_start(void);

#endif
