/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef BOARD_H
#define BOARD_H

#include "driver/uart.h"

#define BOARD_LOCONET_UART UART_NUM_1
#define BOARD_LOCONET_RX_PIN 4
#define BOARD_LOCONET_TX_PIN 5
#define BOARD_LOCONET_RX_INVERT false
#define BOARD_LOCONET_TX_INVERT true

#define BOARD_LED_HEARTBEAT_PIN 19
#define BOARD_LED_NETWORK_PIN 21
#define BOARD_LED_LOCONET_PIN 22

#endif
