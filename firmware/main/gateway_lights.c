/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway_lights.h"

#include <string.h>

#include "device.h"
#include "esp_random.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "gateway.h"
#include "gateway_lights_private.h"
#include "lights_clock.h"
#include "lights_settings.h"
#include "outbound_http.h"
#include "weather.h"
#include "perf_counters.h"
#include "task_stacks.h"

typedef struct GatewayLights {
    Lights lights;
    LightsConfig work;
    ApiEvent event;
    int64_t next_tick_ms;
    SemaphoreHandle_t lock;
    StaticSemaphore_t lock_storage;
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
    const Lights *const lights = gateway_lights_lock();
    memset(&gateway_lights.event, 0, sizeof(gateway_lights.event));
    gateway_lights.event.type = API_EVENT_LIGHTS;
    lights_status(lights, &gateway_lights.event.as.lights.lights);
    gateway_emit(&gateway_lights.event);
    gateway_lights_unlock();
}

typedef struct GatewayLightsPlace {
    bool known;
    ApiLightsLocation location;
} GatewayLightsPlace;

static GatewayLightsPlace gateway_lights_place(void) {
    const Lights *const lights = gateway_lights_lock();
    const GatewayLightsPlace place = {
        .known = lights->config.settings.has_location,
        .location = lights->config.settings.location,
    };
    gateway_lights_unlock();
    return place;
}

void gateway_lights_tick(const int64_t now_ms) {
    if (now_ms < gateway_lights.next_tick_ms) return;
    gateway_lights.next_tick_ms = now_ms + LIGHTS_TICK_MS;
    const GatewayLightsPlace place = gateway_lights_place();
    LightsMomentsClock clock;
    lights_clock_read(place.known ? &place.location : NULL, &clock);
    Lights *const lights = gateway_lights_lock();
    const bool changed = lights_tick_schedule(lights, &clock, weather_room);
    const bool due = lights_due(lights, now_ms) || lights->weather.asked;
    gateway_lights_unlock();
    if (changed) gateway_lights_publish();
    if (due) outbound_http_wake();
}

void gateway_lights_status(ApiLightsStatus *const out) {
    lights_status(gateway_lights_lock(), out);
    gateway_lights_unlock();
}

static const char *gateway_lights_check(const Lights *const lights) {
    return lights_config_problem(&gateway_lights.work, lights->connected ? &lights->board : NULL);
}

static void gateway_lights_take_settings(const Lights *const lights, const ApiLightsConfig *const settings) {
    gateway_lights.work = lights->config;
    gateway_lights.work.settings = *settings;
}

static const char *gateway_lights_take_village(const Lights *const lights, const ApiVillageConfig *const village) {
    return lights_config_compose(&lights->config.settings, village, &gateway_lights.work);
}

const char *gateway_lights_problem(const ApiLightsConfig *const settings) {
    const Lights *const lights = gateway_lights_lock();
    gateway_lights_take_settings(lights, settings);
    const char *const problem = gateway_lights_check(lights);
    gateway_lights_unlock();
    return problem;
}

const char *gateway_lights_village_problem(const ApiVillageConfig *const village) {
    const Lights *const lights = gateway_lights_lock();
    const char *problem = gateway_lights_take_village(lights, village);
    if (!problem) problem = gateway_lights_check(lights);
    gateway_lights_unlock();
    return problem;
}

static void gateway_lights_use_work(Lights *const lights) {
    const int64_t started_us = perf_now_us();
    lights_configure(lights, &gateway_lights.work);
    perf_time(PERF_TIMER_LIGHTS_APPLY, started_us);
}

void gateway_lights_use_settings(const ApiLightsConfig *const settings) {
    Lights *const lights = gateway_lights_lock();
    gateway_lights_take_settings(lights, settings);
    gateway_lights_use_work(lights);
    gateway_lights_unlock();
    gateway_lights_publish();
}

void gateway_lights_use_village(const ApiVillageConfig *const village) {
    Lights *const lights = gateway_lights_lock();
    if (gateway_lights_take_village(lights, village)) gateway_lights.work.houses_count = 0;
    gateway_lights_use_work(lights);
    gateway_lights_unlock();
    gateway_lights_publish();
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

void gateway_lights_effects(WledEffects *const out) {
    *out = gateway_lights_lock()->effects;
    gateway_lights_unlock();
}

static const OutboundLights gateway_lights_outbound = {
    .lock = gateway_lights_lock,
    .unlock = gateway_lights_unlock,
    .publish = gateway_lights_publish,
};

void gateway_lights_init(void) {
    gateway_lights.lock = xSemaphoreCreateMutexStatic(&gateway_lights.lock_storage);
    lights_default_config(&gateway_lights.work);
    lights_init(&gateway_lights.lights, &gateway_lights.work, esp_random());
}

esp_err_t gateway_lights_start(const ApiVillageConfig *const village) {
    const esp_err_t settings = lights_settings_start();
    if (settings != ESP_OK) return settings;
    Lights *const lights = gateway_lights_lock();
    if (lights_config_compose(lights_settings_config(), village, &gateway_lights.work)) {
        gateway_lights.work.houses_count = 0;
    }
    lights_init(lights, &gateway_lights.work, esp_random());
    gateway_lights_unlock();
    return outbound_http_start(
        &gateway_lights_outbound,
        task_table[TASK_OUTBOUND_HTTP].name,
        task_table[TASK_OUTBOUND_HTTP].stack
    );
}
