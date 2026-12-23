/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_saved.h"

#include <stdio.h>

const ApiCodecSaved lights_saved = {.type = &api_lights_config_codec, .version = LIGHTS_SAVED_VERSION, .pack = NULL};

bool lights_saved_check(const ApiLightsConfig *const config, ApiError *const error) {
    const char *const problem = lights_wled_problem(&config->wled);
    if (!problem) return true;
    snprintf(error->message, sizeof(error->message), "%s", problem);
    return false;
}

bool lights_saved_parse(const char *const text, ApiLightsConfig *const out, ApiError *const error) {
    return api_codec_parse_saved(&lights_saved, text, out, error) && lights_saved_check(out, error);
}

char *lights_saved_print(const ApiLightsConfig *const config) {
    return api_codec_print_saved(&lights_saved, config);
}
