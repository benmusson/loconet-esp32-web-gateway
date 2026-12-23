/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_settings.h"

#include "gateway_lights.h"
#include "lights_saved.h"
#include "settings_esp.h"

static ApiLightsSettings lights_reply;
static SemaphoreHandle_t lights_lock;
static JsonStore lights_store = {.partition = NVS_DEFAULT_PART_NAME, .name = "lights", .saved = &lights_saved};

static void lights_settings_defaults(void *const out) {
    *(ApiLightsConfig *)out = api_lights_config_default;
}

static const char *lights_settings_problem(const void *const config) {
    return gateway_lights_problem(config);
}

static void lights_settings_apply(const void *const config) {
    gateway_lights_use_settings(config);
}

SettingsResource lights_settings = {
    .form = &lights_saved,
    .store = {.load = settings_esp_load, .save = settings_esp_save, .context = &lights_store},
    .lock = {.take = settings_esp_take, .give = settings_esp_give, .context = &lights_lock},
    .defaults = lights_settings_defaults,
    .problem = lights_settings_problem,
    .apply = lights_settings_apply,
    .reply = &lights_reply,
    .saved = &lights_reply.saved,
    .config = &lights_reply.config,
};

esp_err_t lights_settings_start(void) {
    return settings_esp_start(&lights_settings, &lights_lock);
}

const ApiLightsConfig *lights_settings_config(void) {
    return &lights_reply.config;
}
