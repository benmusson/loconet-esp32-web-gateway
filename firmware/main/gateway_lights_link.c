/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "device.h"
#include "esp_log.h"
#include "esp_websocket_client.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "gateway_lights_private.h"
#include "lights_fetch.h"

#define LINK_TASK_STACK_SIZE 4096
#define LINK_TASK_PRIORITY 2
#define LINK_CLIENT_STACK_SIZE 3072
#define LINK_FIRST_RETRY_MS 1000
#define LINK_LAST_RETRY_MS 30000
#define LINK_OPEN_TIMEOUT_MS 5000
#define LINK_SEND_TIMEOUT_MS 1000
#define LINK_BODY_SIZE 4096
#define LINK_URI_SIZE 96

static const char *TAG = "lights";

typedef struct LightsTarget {
    bool enabled;
    char address[sizeof(((ApiLightsWled *)0)->address)];
} LightsTarget;

typedef struct LightsLink {
    esp_websocket_client_handle_t client;
    char address[sizeof(((ApiLightsWled *)0)->address)];
    int64_t retry_ms;
    uint32_t backoff_ms;
    char message[LIGHTS_MESSAGE_LIMIT + 1];
} LightsLink;

static LightsLink lights_link = {.backoff_ms = LINK_FIRST_RETRY_MS};

static LightsTarget link_target(void) {
    const Lights *const lights = gateway_lights_lock();
    LightsTarget target = {.enabled = lights->config.wled.enabled && lights->config.wled.address[0] != '\0'};
    strlcpy(target.address, lights->config.wled.address, sizeof(target.address));
    gateway_lights_unlock();
    return target;
}

static void link_close(void) {
    esp_websocket_client_stop(lights_link.client);
    esp_websocket_client_destroy(lights_link.client);
    lights_link.client = NULL;
}

static void link_drop(void) {
    link_close();
    Lights *const lights = gateway_lights_lock();
    const bool was_connected = lights->connected;
    lights_disconnected(lights);
    gateway_lights_unlock();
    if (was_connected) gateway_lights_publish();
}

static void link_retry_later(const int64_t now_ms) {
    lights_link.retry_ms = now_ms + lights_link.backoff_ms;
    lights_link.backoff_ms =
        lights_link.backoff_ms * 2 < LINK_LAST_RETRY_MS ? lights_link.backoff_ms * 2 : LINK_LAST_RETRY_MS;
}

static bool link_open(const char *const address) {
    char uri[LINK_URI_SIZE];
    snprintf(uri, sizeof(uri), "ws://%s/ws", address);
    const esp_websocket_client_config_t config = {
        .uri = uri,
        .buffer_size = LIGHTS_MESSAGE_LIMIT,
        .task_stack = LINK_CLIENT_STACK_SIZE,
        .task_prio = LINK_TASK_PRIORITY,
        .disable_auto_reconnect = true,
        .network_timeout_ms = LINK_OPEN_TIMEOUT_MS,
    };
    lights_link.client = esp_websocket_client_init(&config);
    if (!lights_link.client) return false;
    if (esp_websocket_client_start(lights_link.client) != ESP_OK) return false;
    for (int waited = 0; waited < LINK_OPEN_TIMEOUT_MS; waited += LIGHTS_TICK_MS) {
        if (esp_websocket_client_is_connected(lights_link.client)) return true;
        vTaskDelay(pdMS_TO_TICKS(LIGHTS_TICK_MS));
    }
    return false;
}

static bool link_read_board(const char *const address, char *const body, ApiLightsBoard *const board) {
    return lights_fetch(address, "/json/info", body, LINK_BODY_SIZE) == ESP_OK && lights_board_parse(body, board);
}

static bool link_read_effects(const char *const address, char *const body, LightsEffects *const effects) {
    return lights_fetch(address, "/json/eff", body, LINK_BODY_SIZE) == ESP_OK && lights_effects_parse(body, effects);
}

static bool link_greet(const char *const address) {
    char *const body = malloc(LINK_BODY_SIZE);
    LightsEffects *const effects = malloc(sizeof(LightsEffects));
    ApiLightsBoard board;
    const bool read =
        body && effects && link_read_board(address, body, &board) && link_read_effects(address, body, effects);
    free(body);
    if (read) {
        Lights *const lights = gateway_lights_lock();
        lights->effects = *effects;
        lights_connected(lights, &board);
        gateway_lights_unlock();
        ESP_LOGI(TAG, "Connected to WLED %s at %s, %d LEDs", board.version, address, (int)board.led_count);
    }
    free(effects);
    return read;
}

static void link_connect(const LightsTarget *const target, const int64_t now_ms) {
    strlcpy(lights_link.address, target->address, sizeof(lights_link.address));
    if (link_open(target->address) && link_greet(target->address)) {
        lights_link.backoff_ms = LINK_FIRST_RETRY_MS;
        gateway_lights_publish();
        return;
    }
    ESP_LOGW(TAG, "Can't reach the lights board at %s", target->address);
    if (lights_link.client) link_close();
    link_retry_later(now_ms);
}

static void link_send(const int64_t now_ms) {
    const size_t length =
        lights_next_message(gateway_lights_lock(), now_ms, lights_link.message, sizeof(lights_link.message));
    gateway_lights_unlock();
    if (length == 0) return;
    if (esp_websocket_client_send_text(
            lights_link.client,
            lights_link.message,
            (int)length,
            pdMS_TO_TICKS(LINK_SEND_TIMEOUT_MS)
        )
        < 0) {
        ESP_LOGW(TAG, "A message to the lights board wasn't sent");
    }
}

static void link_step(void) {
    const int64_t now_ms = device_uptime_ms();
    const LightsTarget target = link_target();
    const bool moved = lights_link.client && (!target.enabled || strcmp(lights_link.address, target.address) != 0);
    if (moved) {
        link_drop();
        lights_link.backoff_ms = LINK_FIRST_RETRY_MS;
        lights_link.retry_ms = now_ms;
    } else if (lights_link.client && !esp_websocket_client_is_connected(lights_link.client)) {
        link_drop();
        link_retry_later(now_ms);
    }
    if (!lights_link.client && target.enabled && now_ms >= lights_link.retry_ms) link_connect(&target, now_ms);
    if (lights_link.client) link_send(device_uptime_ms());
}

static void link_task(void *const argument) {
    (void)argument;
    for (;;) {
        link_step();
        vTaskDelay(pdMS_TO_TICKS(LIGHTS_TICK_MS));
    }
}

esp_err_t gateway_lights_link_start(void) {
    const BaseType_t created = xTaskCreate(link_task, "lights", LINK_TASK_STACK_SIZE, NULL, LINK_TASK_PRIORITY, NULL);
    return created == pdPASS ? ESP_OK : ESP_ERR_NO_MEM;
}
