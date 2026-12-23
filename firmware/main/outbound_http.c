/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "device.h"
#include "esp_log.h"
#include "esp_random.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "gateway_lights_private.h"
#include "lights_fetch.h"
#include "lights_socket.h"
#include "outbound_http.h"
#include "outbound_weather.h"
#include "task_stacks.h"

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
    LightsSocket socket;
    char address[sizeof(((ApiLightsWled *)0)->address)];
    int64_t retry_ms;
    uint32_t backoff_ms;
    char message[LIGHTS_MESSAGE_LIMIT + 1];
    char body[OUTBOUND_BODY_SIZE];
    TaskHandle_t task;
} OutboundHttp;

static OutboundHttp outbound;

static LightsTarget outbound_target(void) {
    const Lights *const lights = gateway_lights_lock();
    LightsTarget target = {
        .enabled = lights->config.settings.wled.enabled && lights->config.settings.wled.address[0] != '\0'
    };
    strlcpy(target.address, lights->config.settings.wled.address, sizeof(target.address));
    gateway_lights_unlock();
    return target;
}

static void outbound_close(void) {
    lights_socket_close(&outbound.socket);
}

static void outbound_drop(void) {
    outbound_close();
    Lights *const lights = gateway_lights_lock();
    const bool was_connected = lights->connected;
    lights_disconnected(lights);
    gateway_lights_unlock();
    if (was_connected) gateway_lights_publish();
}

static void outbound_retry_later(const int64_t now_ms) {
    outbound.retry_ms = now_ms + outbound.backoff_ms;
    outbound.backoff_ms =
        outbound.backoff_ms * 2 < OUTBOUND_LAST_RETRY_MS ? outbound.backoff_ms * 2 : OUTBOUND_LAST_RETRY_MS;
}

static bool outbound_open(const char *const address) {
    return lights_socket_open(&outbound.socket, address, OUTBOUND_OPEN_TIMEOUT_MS);
}

static bool outbound_read_board(const char *const address, char *const body, ApiLightsBoard *const board) {
    return lights_fetch(address, "/json/info", body, OUTBOUND_BODY_SIZE) == ESP_OK && lights_board_parse(body, board);
}

static bool outbound_take_effects(const char *const body, const ApiLightsBoard *const board) {
    Lights *const lights = gateway_lights_lock();
    const bool parsed = lights_effects_parse(body, &lights->effects);
    if (parsed) lights_connected(lights, board);
    gateway_lights_unlock();
    return parsed;
}

static bool outbound_greet(const char *const address) {
    ApiLightsBoard board;
    const bool read = outbound_read_board(address, outbound.body, &board)
                   && lights_fetch(address, "/json/eff", outbound.body, OUTBOUND_BODY_SIZE) == ESP_OK
                   && outbound_take_effects(outbound.body, &board);
    if (read) ESP_LOGI(TAG, "Connected to WLED %s at %s, %d LEDs", board.version, address, (int)board.led_count);
    return read;
}

static void outbound_connect(const LightsTarget *const target, const int64_t now_ms) {
    strlcpy(outbound.address, target->address, sizeof(outbound.address));
    if (outbound_open(target->address) && outbound_greet(target->address)) {
        outbound.backoff_ms = OUTBOUND_FIRST_RETRY_MS;
        gateway_lights_publish();
        return;
    }
    ESP_LOGW(TAG, "Can't reach the lights board at %s", target->address);
    outbound_close();
    outbound_retry_later(now_ms);
}

static bool outbound_send(const int64_t now_ms) {
    const size_t length =
        lights_next_message(gateway_lights_lock(), now_ms, outbound.message, sizeof(outbound.message));
    gateway_lights_unlock();
    if (length == 0 || lights_socket_send_text(&outbound.socket, outbound.message, length)) return true;
    ESP_LOGW(TAG, "A message to the lights board wasn't sent");
    return false;
}

static void outbound_weather(void) {
    LightsWeatherRequest request;
    const bool asked = lights_weather_take(&gateway_lights_lock()->weather, &request);
    gateway_lights_unlock();
    if (!asked) return;
    const int8_t cloud = outbound_weather_read(&request, outbound.body, sizeof(outbound.body));
    lights_weather_deliver(&gateway_lights_lock()->weather, request.day, cloud);
    gateway_lights_unlock();
}

static void outbound_step(void) {
    outbound_weather();
    const int64_t now_ms = device_uptime_ms();
    const LightsTarget target = outbound_target();
    const bool open = lights_socket_is_open(&outbound.socket);
    const bool moved = open && (!target.enabled || strcmp(outbound.address, target.address) != 0);
    if (moved) {
        outbound_drop();
        outbound.backoff_ms = OUTBOUND_FIRST_RETRY_MS;
        outbound.retry_ms = now_ms;
    } else if (open && !lights_socket_poll(&outbound.socket)) {
        outbound_drop();
        outbound_retry_later(now_ms);
    }
    const bool closed = !lights_socket_is_open(&outbound.socket);
    if (closed && target.enabled && now_ms >= outbound.retry_ms) outbound_connect(&target, now_ms);
    if (lights_socket_is_open(&outbound.socket) && !outbound_send(device_uptime_ms())) {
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

esp_err_t outbound_http_start(void) {
    outbound.socket.fd = -1;
    outbound.socket.random = esp_random;
    outbound.backoff_ms = OUTBOUND_FIRST_RETRY_MS;
    const BaseType_t created = xTaskCreate(
        outbound_task,
        task_table[TASK_OUTBOUND_HTTP].name,
        task_table[TASK_OUTBOUND_HTTP].stack,
        NULL,
        OUTBOUND_TASK_PRIORITY,
        &outbound.task
    );
    return created == pdPASS ? ESP_OK : ESP_ERR_NO_MEM;
}
