/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_saved.h"

#include <stdio.h>

bool lights_saved_parse(const char *const text, ApiLightsConfig *const out, ApiError *const error) {
    cJSON *const json = cJSON_Parse(text);
    if (!json) {
        snprintf(error->message, sizeof(error->message), "not JSON");
        return false;
    }
    const bool read = lights_saved_migrate(json, error) && api_lights_config_from_json_lenient(json, out, error);
    cJSON_Delete(json);
    if (!read) return false;
    const char *const problem = lights_wled_problem(&out->wled);
    if (!problem) return true;
    snprintf(error->message, sizeof(error->message), "%s", problem);
    return false;
}

char *lights_saved_print(const ApiLightsConfig *const config) {
    cJSON *const json = api_lights_config_to_json(config);
    cJSON_AddNumberToObject(json, "version", LIGHTS_SAVED_VERSION);
    return api_codec_print(json);
}
