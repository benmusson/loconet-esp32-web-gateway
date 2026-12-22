/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway_village.h"

#include <stdlib.h>

#include "freertos/FreeRTOS.h"
#include "freertos/semphr.h"
#include "gateway_lights.h"
#include "village_store.h"

typedef struct GatewayVillage {
    VillageConfig config;
    bool saved;
    SemaphoreHandle_t lock;
} GatewayVillage;

static GatewayVillage gateway_village;

void gateway_village_settings(ApiVillageSettings *const out) {
    xSemaphoreTake(gateway_village.lock, portMAX_DELAY);
    out->saved = gateway_village.saved;
    out->config = gateway_village.config;
    xSemaphoreGive(gateway_village.lock);
}

const char *gateway_village_problem(const VillageConfig *const config) {
    const char *const problem = village_config_problem(config);
    return problem ? problem : gateway_lights_village_problem(config);
}

esp_err_t gateway_village_configure(const VillageConfig *const config) {
    const esp_err_t saved = village_store_save(config);
    if (saved != ESP_OK) return saved;
    xSemaphoreTake(gateway_village.lock, portMAX_DELAY);
    gateway_village.config = *config;
    gateway_village.saved = true;
    xSemaphoreGive(gateway_village.lock);
    gateway_lights_use_village(config);
    return ESP_OK;
}

esp_err_t gateway_village_start(void) {
    gateway_village.lock = xSemaphoreCreateMutex();
    if (!gateway_village.lock) return ESP_ERR_NO_MEM;
    const esp_err_t store = village_store_start();
    gateway_village.saved = store == ESP_OK && village_store_load(&gateway_village.config);
    if (!gateway_village.saved) village_default_config(&gateway_village.config);
    const esp_err_t lights = gateway_lights_start(&gateway_village.config);
    return store != ESP_OK ? store : lights;
}
