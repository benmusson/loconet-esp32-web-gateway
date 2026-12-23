/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway_lights.h"

#include <stdlib.h>

#include "device.h"
#include "esp_random.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "gateway.h"
#include "gateway_lights_private.h"
#include "lights_store.h"
#include "perf_counters.h"

typedef struct GatewayLights {
    Lights lights;
    bool saved;
    SemaphoreHandle_t lock;
} GatewayLights;

static GatewayLights gateway_lights;

Lights *gateway_lights_lock(void) {
    xSemaphoreTake(gateway_lights.lock, portMAX_DELAY);
    return &gateway_lights.lights;
}

void gateway_lights_unlock(void) {
    xSemaphoreGive(gateway_lights.lock);
}

void gateway_lights_publish(void) {
    ApiEvent *const event = perf_malloc(PERF_TAG_LIGHTS, sizeof(ApiEvent));
    if (!event) return;
    event->type = API_EVENT_LIGHTS;
    gateway_lights_status(&event->as.lights.lights);
    gateway_emit(event);
    perf_free(event);
}

void gateway_lights_status(ApiLightsStatus *const out) {
    lights_status(gateway_lights_lock(), out);
    gateway_lights_unlock();
}

void gateway_lights_settings(ApiLightsSettings *const out) {
    const Lights *const lights = gateway_lights_lock();
    out->saved = gateway_lights.saved;
    out->config = (ApiLightsConfig){
        .wled = lights->config.wled,
        .has_location = lights->config.has_location,
        .location = lights->config.location,
        .moments = lights->config.moments,
    };
    gateway_lights_unlock();
}

static const char *gateway_lights_check(const LightsConfig *const config) {
    const Lights *const lights = gateway_lights_lock();
    const ApiLightsBoard board = lights->board;
    const bool connected = lights->connected;
    gateway_lights_unlock();
    return lights_config_problem(config, connected ? &board : NULL);
}

static void gateway_lights_current_houses(LightsConfig *const out, const ApiLightsConfig *const settings) {
    *out = gateway_lights_lock()->config;
    gateway_lights_unlock();
    out->wled = settings->wled;
    out->has_location = settings->has_location;
    out->location = settings->location;
    out->moments = settings->moments;
}

static const char *gateway_lights_current_board(LightsConfig *const out, const ApiVillageConfig *const village) {
    ApiLightsSettings *const settings = perf_malloc(PERF_TAG_LIGHTS, sizeof(ApiLightsSettings));
    if (!settings) return "Out of memory";
    gateway_lights_settings(settings);
    const char *const problem = lights_config_compose(&settings->config, village, out);
    perf_free(settings);
    return problem;
}

const char *gateway_lights_problem(const ApiLightsConfig *const settings) {
    LightsConfig *const config = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsConfig));
    if (!config) return "Out of memory";
    gateway_lights_current_houses(config, settings);
    const char *const problem = gateway_lights_check(config);
    perf_free(config);
    return problem;
}

const char *gateway_lights_village_problem(const ApiVillageConfig *const village) {
    LightsConfig *const config = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsConfig));
    if (!config) return "Out of memory";
    const char *problem = gateway_lights_current_board(config, village);
    if (!problem) problem = gateway_lights_check(config);
    perf_free(config);
    return problem;
}

static void gateway_lights_use(const LightsConfig *const config) {
    const int64_t started_us = perf_now_us();
    lights_configure(gateway_lights_lock(), config);
    gateway_lights_unlock();
    perf_time(PERF_TIMER_LIGHTS_APPLY, started_us);
    gateway_lights_publish();
}

esp_err_t gateway_lights_configure(const ApiLightsConfig *const settings) {
    LightsConfig *const config = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsConfig));
    if (!config) return ESP_ERR_NO_MEM;
    const esp_err_t saved = lights_store_save(settings);
    if (saved == ESP_OK) {
        gateway_lights_current_houses(config, settings);
        gateway_lights.saved = true;
        gateway_lights_use(config);
    }
    perf_free(config);
    return saved;
}

void gateway_lights_use_village(const ApiVillageConfig *const village) {
    LightsConfig *const config = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsConfig));
    if (!config) return;
    if (gateway_lights_current_board(config, village)) config->houses_count = 0;
    gateway_lights_use(config);
    perf_free(config);
}

void gateway_lights_switch(const bool on, ApiLightsStatus *const out) {
    Lights *const lights = gateway_lights_lock();
    lights_switch(lights, on);
    lights_status(lights, out);
    gateway_lights_unlock();
    gateway_lights_publish();
}

bool gateway_lights_switch_house(const uint16_t building, const bool on, ApiLightsStatus *const out) {
    Lights *const lights = gateway_lights_lock();
    const bool switched = lights_switch_house(lights, building, on);
    lights_status(lights, out);
    gateway_lights_unlock();
    if (switched) gateway_lights_publish();
    return switched;
}

LightsHouseResult gateway_lights_find(const uint16_t building, ApiLightsStatus *const out) {
    Lights *const lights = gateway_lights_lock();
    const LightsHouseResult result = lights_find(lights, building, device_uptime_ms());
    lights_status(lights, out);
    gateway_lights_unlock();
    return result;
}

LightsHouseResult gateway_lights_party(const uint16_t building, ApiLightsStatus *const out) {
    Lights *const lights = gateway_lights_lock();
    const LightsHouseResult result = lights_party(lights, building, device_uptime_ms());
    lights_status(lights, out);
    gateway_lights_unlock();
    if (result == LIGHTS_HOUSE_STARTED) gateway_lights_publish();
    return result;
}

LightsEffects *gateway_lights_effects(void) {
    LightsEffects *const copy = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsEffects));
    if (!copy) return NULL;
    *copy = gateway_lights_lock()->effects;
    gateway_lights_unlock();
    return copy;
}

esp_err_t gateway_lights_start(const ApiVillageConfig *const village) {
    gateway_lights.lock = xSemaphoreCreateMutex();
    ApiLightsConfig *const settings = perf_malloc(PERF_TAG_LIGHTS, sizeof(ApiLightsConfig));
    LightsConfig *const config = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsConfig));
    const bool ready = gateway_lights.lock && settings && config;
    if (ready) {
        gateway_lights.saved = lights_store_load(settings);
        if (lights_config_compose(settings, village, config)) config->houses_count = 0;
        lights_init(&gateway_lights.lights, config, esp_random());
    }
    perf_free(settings);
    perf_free(config);
    return ready ? gateway_lights_link_start() : ESP_ERR_NO_MEM;
}
