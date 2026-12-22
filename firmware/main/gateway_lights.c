/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway_lights.h"

#include <stdlib.h>

#include "device.h"
#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "gateway.h"
#include "gateway_lights_private.h"
#include "lights_store.h"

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
    ApiEvent *const event = malloc(sizeof(ApiEvent));
    if (!event) return;
    event->type = API_EVENT_LIGHTS;
    gateway_lights_status(&event->as.lights.lights);
    gateway_emit(event);
    free(event);
}

void gateway_lights_status(ApiLightsStatus *const out) {
    lights_status(gateway_lights_lock(), out);
    gateway_lights_unlock();
}

void gateway_lights_settings(ApiLightsSettings *const out) {
    const Lights *const lights = gateway_lights_lock();
    out->saved = gateway_lights.saved;
    out->config = lights->config;
    gateway_lights_unlock();
}

const char *gateway_lights_problem(const LightsConfig *const config) {
    const Lights *const lights = gateway_lights_lock();
    const ApiLightsBoard board = lights->board;
    const bool connected = lights->connected;
    gateway_lights_unlock();
    return lights_config_problem(config, connected ? &board : NULL);
}

esp_err_t gateway_lights_configure(const LightsConfig *const config) {
    const esp_err_t saved = lights_store_save(config);
    if (saved != ESP_OK) return saved;
    lights_configure(gateway_lights_lock(), config);
    gateway_lights.saved = true;
    gateway_lights_unlock();
    gateway_lights_publish();
    return ESP_OK;
}

void gateway_lights_switch(const bool on, ApiLightsStatus *const out) {
    Lights *const lights = gateway_lights_lock();
    lights_switch(lights, on);
    lights_status(lights, out);
    gateway_lights_unlock();
    gateway_lights_publish();
}

bool gateway_lights_switch_house(const uint8_t index, const bool on, ApiLightsStatus *const out) {
    Lights *const lights = gateway_lights_lock();
    const bool switched = lights_switch_house(lights, index, on);
    lights_status(lights, out);
    gateway_lights_unlock();
    if (switched) gateway_lights_publish();
    return switched;
}

LightsFindResult gateway_lights_find(const uint8_t index, ApiLightsStatus *const out) {
    Lights *const lights = gateway_lights_lock();
    const LightsFindResult result = lights_find(lights, index, device_uptime_ms());
    lights_status(lights, out);
    gateway_lights_unlock();
    return result;
}

LightsEffects *gateway_lights_effects(void) {
    LightsEffects *const copy = malloc(sizeof(LightsEffects));
    if (!copy) return NULL;
    *copy = gateway_lights_lock()->effects;
    gateway_lights_unlock();
    return copy;
}

esp_err_t gateway_lights_start(void) {
    gateway_lights.lock = xSemaphoreCreateMutex();
    LightsConfig *const config = malloc(sizeof(LightsConfig));
    if (!gateway_lights.lock || !config) {
        free(config);
        return ESP_ERR_NO_MEM;
    }
    gateway_lights.saved = lights_store_load(config);
    lights_init(&gateway_lights.lights, config);
    free(config);
    return gateway_lights_link_start();
}
