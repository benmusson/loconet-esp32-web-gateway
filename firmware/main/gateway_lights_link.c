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
#include "perf_counters.h"
#include "task_stacks.h"

#define LINK_TASK_PRIORITY 2
#define LINK_FIRST_RETRY_MS 1000
#define LINK_LAST_RETRY_MS 30000
#define LINK_OPEN_TIMEOUT_MS 5000
#define LINK_BODY_SIZE 4096

static const char *TAG = "lights";

typedef struct LightsTarget {
    bool enabled;
    char address[sizeof(((ApiLightsWled *)0)->address)];
} LightsTarget;

typedef struct LightsLink {
    LightsSocket socket;
    char address[sizeof(((ApiLightsWled *)0)->address)];
    int64_t retry_ms;
    uint32_t backoff_ms;
    char message[LIGHTS_MESSAGE_LIMIT + 1];
    ApiCodecWriter writer;
} LightsLink;

static LightsLink lights_link;

static LightsTarget link_target(void) {
    const Lights *const lights = gateway_lights_lock();
    LightsTarget target = {
        .enabled = lights->config.settings.wled.enabled && lights->config.settings.wled.address[0] != '\0'
    };
    strlcpy(target.address, lights->config.settings.wled.address, sizeof(target.address));
    gateway_lights_unlock();
    return target;
}

static void link_close(void) {
    lights_socket_close(&lights_link.socket);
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
    return lights_socket_open(&lights_link.socket, address, LINK_OPEN_TIMEOUT_MS);
}

static bool link_read_board(const char *const address, char *const body, ApiLightsBoard *const board) {
    return lights_fetch(address, "/json/info", body, LINK_BODY_SIZE) == ESP_OK && lights_board_parse(body, board);
}

static bool link_read_effects(const char *const address, char *const body, LightsEffects *const effects) {
    return lights_fetch(address, "/json/eff", body, LINK_BODY_SIZE) == ESP_OK && lights_effects_parse(body, effects);
}

static bool link_greet(const char *const address) {
    char *const body = perf_malloc(PERF_TAG_LIGHTS, LINK_BODY_SIZE);
    LightsEffects *const effects = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsEffects));
    ApiLightsBoard board;
    const bool read =
        body && effects && link_read_board(address, body, &board) && link_read_effects(address, body, effects);
    perf_free(body);
    if (read) {
        Lights *const lights = gateway_lights_lock();
        lights->effects = *effects;
        lights_connected(lights, &board);
        gateway_lights_unlock();
        ESP_LOGI(TAG, "Connected to WLED %s at %s, %d LEDs", board.version, address, (int)board.led_count);
    }
    perf_free(effects);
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
    link_close();
    link_retry_later(now_ms);
}

static bool link_send(const int64_t now_ms) {
    const size_t length = lights_next_message(
        gateway_lights_lock(),
        now_ms,
        &lights_link.writer,
        lights_link.message,
        sizeof(lights_link.message)
    );
    gateway_lights_unlock();
    if (length == 0 || lights_socket_send_text(&lights_link.socket, lights_link.message, length)) return true;
    ESP_LOGW(TAG, "A message to the lights board wasn't sent");
    return false;
}

typedef struct LinkPlace {
    bool known;
    ApiLightsLocation location;
} LinkPlace;

static LinkPlace link_place(void) {
    const Lights *const lights = gateway_lights_lock();
    const LinkPlace place = {
        .known = lights->config.settings.has_location,
        .location = lights->config.settings.location
    };
    gateway_lights_unlock();
    return place;
}

static void link_moments(void) {
    const LinkPlace place = link_place();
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
    lights_weather_consider(&ask);
}

static void link_step(void) {
    link_moments();
    const int64_t now_ms = device_uptime_ms();
    const LightsTarget target = link_target();
    const bool open = lights_socket_is_open(&lights_link.socket);
    const bool moved = open && (!target.enabled || strcmp(lights_link.address, target.address) != 0);
    if (moved) {
        link_drop();
        lights_link.backoff_ms = LINK_FIRST_RETRY_MS;
        lights_link.retry_ms = now_ms;
    } else if (open && !lights_socket_poll(&lights_link.socket)) {
        link_drop();
        link_retry_later(now_ms);
    }
    const bool closed = !lights_socket_is_open(&lights_link.socket);
    if (closed && target.enabled && now_ms >= lights_link.retry_ms) link_connect(&target, now_ms);
    if (lights_socket_is_open(&lights_link.socket) && !link_send(device_uptime_ms())) {
        link_drop();
        link_retry_later(now_ms);
    }
}

static void link_task(void *const argument) {
    (void)argument;
    for (;;) {
        link_step();
        vTaskDelay(pdMS_TO_TICKS(LIGHTS_TICK_MS));
    }
}

esp_err_t gateway_lights_link_start(void) {
    lights_link.socket.fd = -1;
    lights_link.socket.random = esp_random;
    lights_link.backoff_ms = LINK_FIRST_RETRY_MS;
    const BaseType_t created = xTaskCreate(
        link_task,
        task_table[TASK_LIGHTS].name,
        task_table[TASK_LIGHTS].stack,
        NULL,
        LINK_TASK_PRIORITY,
        NULL
    );
    return created == pdPASS ? ESP_OK : ESP_ERR_NO_MEM;
}
