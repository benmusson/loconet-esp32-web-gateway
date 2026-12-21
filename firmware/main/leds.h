/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LEDS_H
#define LEDS_H

#include <stdbool.h>

#include "esp_err.h"

/**
 * @brief Drive the board's three LEDs. Heartbeat blinks every 2 s, or fast on a fault. Network is on
 *        when joined, double-blinks with the setup access point open, and blinks while joining.
 *        LocoNet is off with no traffic for 30 s, blinks slowly with track power off and fast in
 *        emergency stop, and flickers on each packet.
 */
esp_err_t leds_start(bool fault);

#endif
