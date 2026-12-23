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
#include "lights_clock.h"
#include "lights_fetch.h"
#include "lights_socket.h"
#include "lights_weather.h"
#include "task_stacks.h"

#define NET_TASK_PRIORITY 2
#define NET_FIRST_RETRY_MS 1000
#define NET_LAST_RETRY_MS 30000
#define NET_OPEN_TIMEOUT_MS 5000
#define NET_BODY_SIZE 4096

static const char *TAG = "lights_net";

typedef struct LightsTarget {
    bool enabled;
    char address[sizeof(((ApiLightsWled *)0)->address)];
} LightsTarget;

typedef struct LightsNet {
    LightsSocket socket;
    char address[sizeof(((ApiLightsWled *)0)->address)];
    int64_t retry_ms;
    uint32_t backoff_ms;
    char message[LIGHTS_MESSAGE_LIMIT + 1];
    char body[NET_BODY_SIZE];
} LightsNet;

static LightsNet lights_net;

static LightsTarget net_target(void) {
    const Lights *const lights = gateway_lights_lock();
    LightsTarget target = {
        .enabled = lights->config.settings.wled.enabled && lights->config.settings.wled.address[0] != '\0'
    };
    strlcpy(target.address, lights->config.settings.wled.address, sizeof(target.address));
    gateway_lights_unlock();
    return target;
}

static void net_close(void) {
    lights_socket_close(&lights_net.socket);
}

static void net_drop(void) {
    net_close();
    Lights *const lights = gateway_lights_lock();
    const bool was_connected = lights->connected;
    lights_disconnected(lights);
    gateway_lights_unlock();
    if (was_connected) gateway_lights_publish();
}

static void net_retry_later(const int64_t now_ms) {
    lights_net.retry_ms = now_ms + lights_net.backoff_ms;
    lights_net.backoff_ms =
        lights_net.backoff_ms * 2 < NET_LAST_RETRY_MS ? lights_net.backoff_ms * 2 : NET_LAST_RETRY_MS;
}

static bool net_open(const char *const address) {
    return lights_socket_open(&lights_net.socket, address, NET_OPEN_TIMEOUT_MS);
}

static bool net_read_board(const char *const address, char *const body, ApiLightsBoard *const board) {
    return lights_fetch(address, "/json/info", body, NET_BODY_SIZE) == ESP_OK && lights_board_parse(body, board);
}

static bool net_take_effects(const char *const body, const ApiLightsBoard *const board) {
    Lights *const lights = gateway_lights_lock();
    const bool parsed = lights_effects_parse(body, &lights->effects);
    if (parsed) lights_connected(lights, board);
    gateway_lights_unlock();
    return parsed;
}

static bool net_greet(const char *const address) {
    ApiLightsBoard board;
    const bool read = net_read_board(address, lights_net.body, &board)
                   && lights_fetch(address, "/json/eff", lights_net.body, NET_BODY_SIZE) == ESP_OK
                   && net_take_effects(lights_net.body, &board);
    if (read) ESP_LOGI(TAG, "Connected to WLED %s at %s, %d LEDs", board.version, address, (int)board.led_count);
    return read;
}

static void net_connect(const LightsTarget *const target, const int64_t now_ms) {
    strlcpy(lights_net.address, target->address, sizeof(lights_net.address));
    if (net_open(target->address) && net_greet(target->address)) {
        lights_net.backoff_ms = NET_FIRST_RETRY_MS;
        gateway_lights_publish();
        return;
    }
    ESP_LOGW(TAG, "Can't reach the lights board at %s", target->address);
    net_close();
    net_retry_later(now_ms);
}

static bool net_send(const int64_t now_ms) {
    const size_t length =
        lights_next_message(gateway_lights_lock(), now_ms, lights_net.message, sizeof(lights_net.message));
    gateway_lights_unlock();
    if (length == 0 || lights_socket_send_text(&lights_net.socket, lights_net.message, length)) return true;
    ESP_LOGW(TAG, "A message to the lights board wasn't sent");
    return false;
}

typedef struct NetPlace {
    bool known;
    ApiLightsLocation location;
} NetPlace;

static NetPlace net_place(void) {
    const Lights *const lights = gateway_lights_lock();
    const NetPlace place = {
        .known = lights->config.settings.has_location,
        .location = lights->config.settings.location
    };
    gateway_lights_unlock();
    return place;
}

static void net_moments(void) {
    const NetPlace place = net_place();
    LightsMomentsClock clock;
    lights_clock_read(place.known ? &place.location : NULL, &clock);
    Lights *const lights = gateway_lights_lock();
    const LightsWeatherAsk ask = {
        .wanted = lights->config.settings.moments.dusk.weather && place.known && clock.known,
        .location = place.location,
        .day = clock.day,
        .minute = clock.minute,
        .dusk = lights_moments_dusk(&lights->config, &clock),
    };
    clock.cloud_cover = ask.wanted ? lights_weather_cloud(clock.day) : LIGHTS_MOMENTS_NO_CLOUD;
    const bool changed = lights_tick_moments(lights, &clock);
    gateway_lights_unlock();
    if (changed) gateway_lights_publish();
    lights_weather_consider(&ask, lights_net.body, sizeof(lights_net.body));
}

static void net_step(void) {
    net_moments();
    const int64_t now_ms = device_uptime_ms();
    const LightsTarget target = net_target();
    const bool open = lights_socket_is_open(&lights_net.socket);
    const bool moved = open && (!target.enabled || strcmp(lights_net.address, target.address) != 0);
    if (moved) {
        net_drop();
        lights_net.backoff_ms = NET_FIRST_RETRY_MS;
        lights_net.retry_ms = now_ms;
    } else if (open && !lights_socket_poll(&lights_net.socket)) {
        net_drop();
        net_retry_later(now_ms);
    }
    const bool closed = !lights_socket_is_open(&lights_net.socket);
    if (closed && target.enabled && now_ms >= lights_net.retry_ms) net_connect(&target, now_ms);
    if (lights_socket_is_open(&lights_net.socket) && !net_send(device_uptime_ms())) {
        net_drop();
        net_retry_later(now_ms);
    }
}

static void net_task(void *const argument) {
    (void)argument;
    for (;;) {
        net_step();
        vTaskDelay(pdMS_TO_TICKS(LIGHTS_TICK_MS));
    }
}

esp_err_t gateway_lights_net_start(void) {
    lights_net.socket.fd = -1;
    lights_net.socket.random = esp_random;
    lights_net.backoff_ms = NET_FIRST_RETRY_MS;
    const BaseType_t created = xTaskCreate(
        net_task,
        task_table[TASK_LIGHTS_NET].name,
        task_table[TASK_LIGHTS_NET].stack,
        NULL,
        NET_TASK_PRIORITY,
        NULL
    );
    return created == pdPASS ? ESP_OK : ESP_ERR_NO_MEM;
}
