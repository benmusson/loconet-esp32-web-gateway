/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "leds.h"

#include "board.h"
#include "device.h"
#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "gateway.h"
#include "wifi_manager.h"
#include "task_stacks.h"

#define LEDS_TICK_MS 20
#define LEDS_REFRESH_TICKS 10
#define LEDS_LOCONET_IDLE_MS 30000
#define LEDS_FLICKER_MS 40
#define LEDS_TASK_PRIORITY 2
#define LEDS_SETUP_SECOND_START_MS 250
#define LEDS_SETUP_SECOND_END_MS 350

typedef enum LedsNetwork {
    LEDS_NETWORK_JOINING = 0,
    LEDS_NETWORK_JOINED,
    LEDS_NETWORK_SETUP,
} LedsNetwork;

typedef struct LedsInputs {
    LedsNetwork network;
    LayoutPowerState power;
    int64_t last_packet_ms;
} LedsInputs;

static bool leds_fault;

typedef struct LedsBlink {
    int period_ms;
    int on_ms;
} LedsBlink;

static const LedsBlink leds_heartbeat_blink = {.period_ms = 2000, .on_ms = 100};
static const LedsBlink leds_fault_blink = {.period_ms = 200, .on_ms = 100};
static const LedsBlink leds_joining_blink = {.period_ms = 500, .on_ms = 250};
static const LedsBlink leds_power_off_blink = {.period_ms = 1000, .on_ms = 500};
static const LedsBlink leds_emergency_stop_blink = {.period_ms = 250, .on_ms = 125};
static const LedsBlink leds_setup_first_blink = {.period_ms = 1500, .on_ms = 100};

static bool leds_blink(const LedsBlink *const blink, const int64_t now_ms) {
    return now_ms % blink->period_ms < blink->on_ms;
}

static bool leds_heartbeat(const int64_t now_ms) {
    return leds_blink(leds_fault ? &leds_fault_blink : &leds_heartbeat_blink, now_ms);
}

static bool leds_setup(const int64_t now_ms) {
    const int64_t phase_ms = now_ms % leds_setup_first_blink.period_ms;
    const bool second = phase_ms >= LEDS_SETUP_SECOND_START_MS && phase_ms < LEDS_SETUP_SECOND_END_MS;
    return leds_blink(&leds_setup_first_blink, now_ms) || second;
}

static bool leds_network(const LedsNetwork network, const int64_t now_ms) {
    switch (network) {
    case LEDS_NETWORK_JOINED:
        return true;
    case LEDS_NETWORK_SETUP:
        return leds_setup(now_ms);
    default:
        return leds_blink(&leds_joining_blink, now_ms);
    }
}

static bool leds_packet_within(const LedsInputs *const inputs, const int64_t window_ms, const int64_t now_ms) {
    return inputs->last_packet_ms != LAYOUT_NEVER && now_ms - inputs->last_packet_ms < window_ms;
}

static bool leds_loconet_base(const LedsInputs *const inputs, const int64_t now_ms) {
    if (!leds_packet_within(inputs, LEDS_LOCONET_IDLE_MS, now_ms)) return false;
    if (inputs->power == LAYOUT_POWER_OFF) return leds_blink(&leds_power_off_blink, now_ms);
    if (inputs->power == LAYOUT_POWER_EMERGENCY_STOP) return leds_blink(&leds_emergency_stop_blink, now_ms);
    return true;
}

static bool leds_loconet(const LedsInputs *const inputs, const int64_t now_ms) {
    return leds_loconet_base(inputs, now_ms) != leds_packet_within(inputs, LEDS_FLICKER_MS, now_ms);
}

static LedsNetwork leds_read_network(void) {
    WifiManagerStatus status;
    wifi_manager_status(&status);
    if (status.access_point_active) return LEDS_NETWORK_SETUP;
    return status.station_connected ? LEDS_NETWORK_JOINED : LEDS_NETWORK_JOINING;
}

static void leds_read_loconet(LedsInputs *const inputs) {
    const GatewayState *const state = gateway_lock();
    inputs->power = state->layout.power.state;
    inputs->last_packet_ms = state->last_packet_ms;
    gateway_unlock();
}

static void leds_task(void *const argument) {
    (void)argument;
    LedsInputs inputs =
        {.network = LEDS_NETWORK_JOINING, .power = LAYOUT_POWER_UNKNOWN, .last_packet_ms = LAYOUT_NEVER};
    for (uint32_t tick = 0;; tick++) {
        if (tick % LEDS_REFRESH_TICKS == 0) inputs.network = leds_read_network();
        leds_read_loconet(&inputs);
        const int64_t now_ms = device_uptime_ms();
        gpio_set_level(BOARD_LED_HEARTBEAT_PIN, leds_heartbeat(now_ms));
        gpio_set_level(BOARD_LED_NETWORK_PIN, leds_network(inputs.network, now_ms));
        gpio_set_level(BOARD_LED_LOCONET_PIN, leds_loconet(&inputs, now_ms));
        vTaskDelay(pdMS_TO_TICKS(LEDS_TICK_MS));
    }
}

esp_err_t leds_start(const bool fault) {
    leds_fault = fault;
    const gpio_config_t config = {
        .pin_bit_mask =
            (1ULL << BOARD_LED_HEARTBEAT_PIN) | (1ULL << BOARD_LED_NETWORK_PIN) | (1ULL << BOARD_LED_LOCONET_PIN),
        .mode = GPIO_MODE_OUTPUT,
    };
    const esp_err_t configured = gpio_config(&config);
    if (configured != ESP_OK) return configured;
    const BaseType_t created =
        xTaskCreate(leds_task, task_table[TASK_LEDS].name, task_table[TASK_LEDS].stack, NULL, LEDS_TASK_PRIORITY, NULL);
    return created == pdPASS ? ESP_OK : ESP_ERR_NO_MEM;
}
