/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway_village.h"

#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "gateway_lights.h"
#include "perf_counters.h"
#include "village_store.h"

typedef struct GatewayVillage {
    ApiVillageSettings settings;
    SemaphoreHandle_t lock;
} GatewayVillage;

static GatewayVillage gateway_village;

esp_err_t gateway_village_reply(httpd_req_t *const req, const GatewayVillageReply reply) {
    xSemaphoreTake(gateway_village.lock, portMAX_DELAY);
    const esp_err_t result = reply(req, &gateway_village.settings);
    xSemaphoreGive(gateway_village.lock);
    return result;
}

const char *gateway_village_problem(const VillageConfig *const config) {
    const char *const problem = village_config_problem(config);
    return problem ? problem : gateway_lights_village_problem(config);
}

esp_err_t gateway_village_configure(const VillageConfig *const config) {
    const int64_t started_us = perf_now_us();
    const esp_err_t saved = village_store_save(config);
    perf_time(PERF_TIMER_VILLAGE_SAVE, started_us);
    if (saved != ESP_OK) return saved;
    xSemaphoreTake(gateway_village.lock, portMAX_DELAY);
    gateway_village.settings.config = *config;
    gateway_village.settings.saved = true;
    xSemaphoreGive(gateway_village.lock);
    gateway_lights_use_village(config);
    return ESP_OK;
}

esp_err_t gateway_village_start(void) {
    gateway_village.lock = xSemaphoreCreateMutex();
    if (!gateway_village.lock) return ESP_ERR_NO_MEM;
    const esp_err_t store = village_store_start();
    gateway_village.settings.saved = store == ESP_OK && village_store_load(&gateway_village.settings.config);
    if (!gateway_village.settings.saved) village_default_config(&gateway_village.settings.config);
    const esp_err_t lights = gateway_lights_start(&gateway_village.settings.config);
    return store != ESP_OK ? store : lights;
}
