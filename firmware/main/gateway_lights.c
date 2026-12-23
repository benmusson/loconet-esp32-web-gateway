/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway_lights.h"

#include "device.h"
#include "esp_random.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "gateway.h"
#include "gateway_lights_private.h"
#include "lights_settings.h"
#include "perf_counters.h"

typedef struct GatewayLights {
    Lights lights;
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
    ApiEvent *const event = gateway_event_new(API_EVENT_LIGHTS);
    if (event) gateway_lights_status(&event->as.lights.lights);
    gateway_emit_new(event);
}

void gateway_lights_status(ApiLightsStatus *const out) {
    lights_status(gateway_lights_lock(), out);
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
    out->settings = *settings;
}

static const char *gateway_lights_current_board(LightsConfig *const out, const ApiVillageConfig *const village) {
    const char *const problem = lights_config_compose(&gateway_lights_lock()->config.settings, village, out);
    gateway_lights_unlock();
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

void gateway_lights_use_settings(const ApiLightsConfig *const settings) {
    LightsConfig *const config = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsConfig));
    if (!config) return;
    gateway_lights_current_houses(config, settings);
    gateway_lights_use(config);
    perf_free(config);
}

void gateway_lights_use_village(const ApiVillageConfig *const village) {
    LightsConfig *const config = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsConfig));
    if (!config) return;
    if (gateway_lights_current_board(config, village)) config->houses_count = 0;
    gateway_lights_use(config);
    perf_free(config);
}

typedef struct GatewayLightsRequest {
    uint16_t building;
    bool on;
    LightsHouseResult result;
} GatewayLightsRequest;

typedef bool (*GatewayLightsAction)(Lights *lights, GatewayLightsRequest *request);

static void gateway_lights_act(
    const GatewayLightsAction action,
    GatewayLightsRequest *const request,
    ApiLightsStatus *const out
) {
    Lights *const lights = gateway_lights_lock();
    const bool changed = action(lights, request);
    lights_status(lights, out);
    gateway_lights_unlock();
    if (changed) gateway_lights_publish();
}

static bool gateway_lights_switch_village(Lights *const lights, GatewayLightsRequest *const request) {
    lights_switch(lights, request->on);
    return true;
}

static bool gateway_lights_switch_one(Lights *const lights, GatewayLightsRequest *const request) {
    request->result =
        lights_switch_house(lights, request->building, request->on) ? LIGHTS_HOUSE_STARTED : LIGHTS_HOUSE_MISSING;
    return request->result == LIGHTS_HOUSE_STARTED;
}

static bool gateway_lights_find_one(Lights *const lights, GatewayLightsRequest *const request) {
    request->result = lights_find(lights, request->building, device_uptime_ms());
    return false;
}

static bool gateway_lights_party_one(Lights *const lights, GatewayLightsRequest *const request) {
    request->result = lights_party(lights, request->building, device_uptime_ms());
    return request->result == LIGHTS_HOUSE_STARTED;
}

void gateway_lights_switch(const bool on, ApiLightsStatus *const out) {
    GatewayLightsRequest request = {.on = on};
    gateway_lights_act(gateway_lights_switch_village, &request, out);
}

bool gateway_lights_switch_house(const uint16_t building, const bool on, ApiLightsStatus *const out) {
    GatewayLightsRequest request = {.building = building, .on = on};
    gateway_lights_act(gateway_lights_switch_one, &request, out);
    return request.result == LIGHTS_HOUSE_STARTED;
}

LightsHouseResult gateway_lights_find(const uint16_t building, ApiLightsStatus *const out) {
    GatewayLightsRequest request = {.building = building};
    gateway_lights_act(gateway_lights_find_one, &request, out);
    return request.result;
}

LightsHouseResult gateway_lights_party(const uint16_t building, ApiLightsStatus *const out) {
    GatewayLightsRequest request = {.building = building};
    gateway_lights_act(gateway_lights_party_one, &request, out);
    return request.result;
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
    LightsConfig *const config = perf_malloc(PERF_TAG_LIGHTS, sizeof(LightsConfig));
    const bool ready = gateway_lights.lock && config && lights_settings_start() == ESP_OK;
    if (ready) {
        if (lights_config_compose(lights_settings_config(), village, config)) config->houses_count = 0;
        lights_init(&gateway_lights.lights, config, esp_random());
    }
    perf_free(config);
    return ready ? gateway_lights_link_start() : ESP_ERR_NO_MEM;
}
