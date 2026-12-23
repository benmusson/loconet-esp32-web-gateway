/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_store.h"

#include "json_store.h"
#include "lights_saved.h"

static bool lights_store_check(const void *const value, ApiError *const error) {
    return lights_saved_check(value, error);
}

static const JsonStore lights_store = {
    .partition = NVS_DEFAULT_PART_NAME,
    .name = "lights",
    .saved = &lights_saved,
    .check = lights_store_check,
};

bool lights_store_load(ApiLightsConfig *const out) {
    const bool loaded = json_store_load(&lights_store, out);
    if (!loaded) *out = api_lights_config_default;
    return loaded;
}

esp_err_t lights_store_save(const ApiLightsConfig *const config) {
    return json_store_save(&lights_store, config);
}
