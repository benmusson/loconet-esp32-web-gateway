/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_saved.h"

static const char *lights_saved_problem(const void *const value) {
    const ApiLightsConfig *const config = value;
    return lights_wled_problem(&config->wled);
}

const ApiCodecSaved lights_saved = {
    .type = &api_lights_config_codec,
    .version = LIGHTS_SAVED_VERSION,
    .pack = NULL,
    .problem = lights_saved_problem,
};
