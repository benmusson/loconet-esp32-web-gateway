/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>

#include "cJSON.h"
#include "lights.h"

static const cJSON *lights_member(const cJSON *const object, const char *const name) {
    return cJSON_GetObjectItemCaseSensitive(object, name);
}

bool lights_board_parse(const char *const text, ApiLightsBoard *const out) {
    cJSON *const json = cJSON_Parse(text);
    const cJSON *const version = lights_member(json, "ver");
    const cJSON *const leds = lights_member(json, "leds");
    const cJSON *const count = lights_member(leds, "count");
    const cJSON *const segments = lights_member(leds, "maxseg");
    const bool read = cJSON_IsString(version) && cJSON_IsNumber(count) && count->valueint >= 0;
    if (read) {
        *out = (ApiLightsBoard){
            .led_count = count->valueint,
            .segment_limit = cJSON_IsNumber(segments) ? segments->valueint : LIGHTS_HOUSE_LIMIT,
        };
        snprintf(out->version, sizeof(out->version), "%s", version->valuestring);
    }
    cJSON_Delete(json);
    return read;
}
