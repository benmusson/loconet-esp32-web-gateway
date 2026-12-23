/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "device.h"
#include "esp_log.h"
#include "esp_random.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "lights.h"
#include "wled_board.h"
#include "http_fetch.h"
#include "wled_socket.h"
#include "outbound_http.h"
#include "weather.h"

#define OUTBOUND_TASK_PRIORITY 2
#define OUTBOUND_FIRST_RETRY_MS 1000
#define OUTBOUND_LAST_RETRY_MS 30000
#define OUTBOUND_OPEN_TIMEOUT_MS 5000
#define OUTBOUND_BODY_SIZE 4096
#define OUTBOUND_IDLE_MS 1000

static const char *TAG = "outbound_http";

typedef struct LightsTarget {
    bool enabled;
    char address[sizeof(((ApiLightsWled *)0)->address)];
} LightsTarget;

typedef struct OutboundHttp {
    WledSocket socket;
    char address[sizeof(((ApiLightsWled *)0)->address)];
    int64_t retry_ms;
    uint32_t backoff_ms;
    char message[WLED_MESSAGE_LIMIT + 1];
    char body[OUTBOUND_BODY_SIZE];
    TaskHandle_t task;
    const OutboundLights *lights;
} OutboundHttp;

static OutboundHttp outbound;

static LightsTarget outbound_target(void) {
    const Lights *const lights = outbound.lights->lock();
    LightsTarget target = {
        .enabled = lights->config.settings.wled.enabled && lights->config.settings.wled.address[0] != '\0'
    };
    strlcpy(target.address, lights->config.settings.wled.address, sizeof(target.address));
    outbound.lights->unlock();
    return target;
}

static void outbound_close(void) {
    wled_socket_close(&outbound.socket);
}

static void outbound_drop(void) {
    outbound_close();
    Lights *const lights = outbound.lights->lock();
    const bool was_connected = lights->connected;
    lights_disconnected(lights);
    outbound.lights->unlock();
    if (was_connected) outbound.lights->publish();
}

static void outbound_retry_later(const int64_t now_ms) {
    outbound.retry_ms = now_ms + outbound.backoff_ms;
    outbound.backoff_ms =
        outbound.backoff_ms * 2 < OUTBOUND_LAST_RETRY_MS ? outbound.backoff_ms * 2 : OUTBOUND_LAST_RETRY_MS;
}

static bool outbound_open(const char *const address) {
    return wled_socket_open(&outbound.socket, address, OUTBOUND_OPEN_TIMEOUT_MS);
}

static bool outbound_read_board(const char *const address, char *const body, ApiLightsBoard *const board) {
    return http_fetch(address, "/json/info", body, OUTBOUND_BODY_SIZE) == ESP_OK && wled_board_parse(body, board);
}

static bool outbound_take_effects(const char *const body, const ApiLightsBoard *const board) {
    Lights *const lights = outbound.lights->lock();
    const bool parsed = wled_effects_parse(body, &lights->effects);
    if (parsed) lights_connected(lights, board);
    outbound.lights->unlock();
    return parsed;
}

static bool outbound_greet(const char *const address) {
    ApiLightsBoard board;
    const bool read = outbound_read_board(address, outbound.body, &board)
                   && http_fetch(address, "/json/eff", outbound.body, OUTBOUND_BODY_SIZE) == ESP_OK
                   && outbound_take_effects(outbound.body, &board);
    if (read) ESP_LOGI(TAG, "Connected to WLED %s at %s, %d LEDs", board.version, address, (int)board.led_count);
    return read;
}

static void outbound_connect(const LightsTarget *const target, const int64_t now_ms) {
    strlcpy(outbound.address, target->address, sizeof(outbound.address));
    if (outbound_open(target->address) && outbound_greet(target->address)) {
        outbound.backoff_ms = OUTBOUND_FIRST_RETRY_MS;
        outbound.lights->publish();
        return;
    }
    ESP_LOGW(TAG, "Can't reach the lights board at %s", target->address);
    outbound_close();
    outbound_retry_later(now_ms);
}

static bool outbound_send(const int64_t now_ms) {
    const size_t length =
        lights_next_message(outbound.lights->lock(), now_ms, outbound.message, sizeof(outbound.message));
    outbound.lights->unlock();
    if (length == 0 || wled_socket_send_text(&outbound.socket, outbound.message, length)) return true;
    ESP_LOGW(TAG, "A message to the lights board wasn't sent");
    return false;
}

static void outbound_weather(void) {
    LightsWeatherRequest request;
    const bool asked = lights_weather_take(&outbound.lights->lock()->weather, &request);
    outbound.lights->unlock();
    if (!asked) return;
    const int8_t cloud = weather_read(&request, outbound.body, sizeof(outbound.body));
    lights_weather_deliver(&outbound.lights->lock()->weather, request.day, cloud);
    outbound.lights->unlock();
}

static void outbound_step(void) {
    outbound_weather();
    const int64_t now_ms = device_uptime_ms();
    const LightsTarget target = outbound_target();
    const bool open = wled_socket_is_open(&outbound.socket);
    const bool moved = open && (!target.enabled || strcmp(outbound.address, target.address) != 0);
    if (moved) {
        outbound_drop();
        outbound.backoff_ms = OUTBOUND_FIRST_RETRY_MS;
        outbound.retry_ms = now_ms;
    } else if (open && !wled_socket_poll(&outbound.socket)) {
        outbound_drop();
        outbound_retry_later(now_ms);
    }
    const bool closed = !wled_socket_is_open(&outbound.socket);
    if (closed && target.enabled && now_ms >= outbound.retry_ms) outbound_connect(&target, now_ms);
    if (wled_socket_is_open(&outbound.socket) && !outbound_send(device_uptime_ms())) {
        outbound_drop();
        outbound_retry_later(now_ms);
    }
}

static void outbound_task(void *const argument) {
    (void)argument;
    for (;;) {
        ulTaskNotifyTake(pdTRUE, pdMS_TO_TICKS(OUTBOUND_IDLE_MS));
        outbound_step();
        vTaskDelay(pdMS_TO_TICKS(LIGHTS_TICK_MS));
    }
}

void outbound_http_wake(void) {
    if (outbound.task) xTaskNotifyGive(outbound.task);
}

esp_err_t outbound_http_start(const OutboundLights *const lights, const char *const name, const size_t stack) {
    outbound.lights = lights;
    outbound.socket.fd = -1;
    outbound.socket.random = esp_random;
    outbound.backoff_ms = OUTBOUND_FIRST_RETRY_MS;
    const BaseType_t created = xTaskCreate(outbound_task, name, stack, NULL, OUTBOUND_TASK_PRIORITY, &outbound.task);
    return created == pdPASS ? ESP_OK : ESP_ERR_NO_MEM;
}
