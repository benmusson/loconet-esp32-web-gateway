#pragma once

/* ESP32 LocoNet/RS485 board v1 pin map. */

// LocoNet interface
#define BOARD_LN_UART       1
#define BOARD_LN_RX_PIN     4
#define BOARD_LN_TX_PIN     5
#define BOARD_LN_RX_INVERT  false
#define BOARD_LN_TX_INVERT  true

// Onboard LEDs
#define BOARD_LED1_PIN      19
#define BOARD_LED2_PIN      21
#define BOARD_LED3_PIN      22

// DIP switches (SW8 is GPIO2, a strapping pin: must be ON to flash)
#define BOARD_SW1_PIN       25
#define BOARD_SW2_PIN       26
#define BOARD_SW3_PIN       27
#define BOARD_SW4_PIN       14
#define BOARD_SW5_PIN       13
#define BOARD_SW6_PIN       12
#define BOARD_SW7_PIN       15
