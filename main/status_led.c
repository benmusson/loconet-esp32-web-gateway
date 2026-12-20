#include <stdbool.h>

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "esp_timer.h"

#include "board.h"
#include "layout_state.h"
#include "loconet_bridge.h"
#include "status_led.h"
#include "wifi.h"

#define TICK_MS                 20
#define STATE_REFRESH_TICKS     10      /* re-read Wi-Fi/LocoNet state every 200 ms */
#define LOCONET_IDLE_MS         30000
#define ACTIVITY_FLICKER_MS     40

typedef enum { WIFI_LED_CONNECTING, WIFI_LED_CONNECTED, WIFI_LED_SETUP_AP } wifi_led_state_t;

static volatile int64_t s_activity_until_ms;
static volatile bool s_fault;

static int64_t now_ms(void) {
    return esp_timer_get_time() / 1000;
}

void status_led_loconet_activity(void) {
    s_activity_until_ms = now_ms() + ACTIVITY_FLICKER_MS;
}

void status_led_set_fault(void) {
    s_fault = true;
}

/* Position within a repeating period, in ms. */
static int phase(int64_t t, int period_ms) {
    return (int)(t % period_ms);
}

static bool led1_pattern(int64_t t) {
    if (s_fault) return phase(t, 200) < 100;          /* 5 Hz */
    return phase(t, 2000) < 100;                       /* heartbeat */
}

static bool led2_pattern(wifi_led_state_t state, int64_t t) {
    switch (state) {
    case WIFI_LED_CONNECTED:
        return true;
    case WIFI_LED_SETUP_AP: {                          /* double blink every 1.5 s */
        int p = phase(t, 1500);
        return p < 100 || (p >= 250 && p < 350);
    }
    default:
        return phase(t, 500) < 250;                    /* 2 Hz */
    }
}

static bool led3_pattern(bool bus_active, layout_power_t power, int64_t t) {
    bool base;
    if (!bus_active) base = false;
    else if (power == LAYOUT_POWER_OFF) base = phase(t, 1000) < 500;     /* 1 Hz */
    else if (power == LAYOUT_POWER_ESTOP) base = phase(t, 250) < 125;    /* 4 Hz */
    else base = true;

    /* Activity flicker: briefly invert the base state. */
    if (t < s_activity_until_ms) return !base;
    return base;
}

static void led_task(void *arg) {
    wifi_led_state_t wifi_state = WIFI_LED_CONNECTING;
    bool bus_active = false;
    layout_power_t power = LAYOUT_POWER_UNKNOWN;

    for (int tick = 0;; tick++) {
        const int64_t t = now_ms();

        if (tick % STATE_REFRESH_TICKS == 0) {
            wifi_status_t ws;
            wifi_get_status(&ws);
            if (ws.ap_active) wifi_state = WIFI_LED_SETUP_AP;
            else if (ws.sta_connected) wifi_state = WIFI_LED_CONNECTED;
            else wifi_state = WIFI_LED_CONNECTING;

            loconet_bridge_stats_t ls;
            loconet_bridge_get_stats(&ls);
            bus_active = ls.last_rx_ms >= 0 && (t - ls.last_rx_ms) < LOCONET_IDLE_MS;
            power = layout_state_power();
        }

        gpio_set_level(BOARD_LED1_PIN, led1_pattern(t));
        gpio_set_level(BOARD_LED2_PIN, led2_pattern(wifi_state, t));
        gpio_set_level(BOARD_LED3_PIN, led3_pattern(bus_active, power, t));

        vTaskDelay(pdMS_TO_TICKS(TICK_MS));
    }
}

void status_led_start(void) {
    const gpio_config_t cfg = {
        .pin_bit_mask = (1ULL << BOARD_LED1_PIN) | (1ULL << BOARD_LED2_PIN) | (1ULL << BOARD_LED3_PIN),
        .mode = GPIO_MODE_OUTPUT,
    };
    ESP_ERROR_CHECK(gpio_config(&cfg));
    xTaskCreate(led_task, "status_led", 2048, NULL, 2, NULL);
}
