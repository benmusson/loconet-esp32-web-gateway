/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "conformance_values.h"

#include <string.h>

#include "conformance.h"
#include "json_codec.h"

static bool conformance_patched(
    const ApiCodecType *const type,
    const void *const defaults,
    const cJSON *const patch,
    void *const out
) {
    cJSON *const merged = patch ? conformance_merge(json_of(type, defaults), patch) : json_of(type, defaults);
    ApiError error;
    const bool read = json_into(type, merged, out, API_CODEC_STRICT, &error);
    cJSON_Delete(merged);
    return read;
}

bool conformance_train_config_of(const cJSON *const patch, TrainConfig *const out) {
    return conformance_patched(&api_train_config_codec, &api_train_config_default, patch, out);
}

LocoNetDirection conformance_direction(const cJSON *const text) {
    return cJSON_IsString(text) && strcmp(text->valuestring, "reverse") == 0 ? LOCONET_DIRECTION_REVERSE
                                                                             : LOCONET_DIRECTION_FORWARD;
}

static bool conformance_houses(const cJSON *const houses, LightsConfig *const out) {
    out->houses_count = 0;
    const cJSON *house;
    cJSON_ArrayForEach(house, houses) {
        if (out->houses_count == LIGHTS_HOUSE_LIMIT) return false;
        LightsHouse *const added = &out->houses[out->houses_count++];
        added->building = (uint16_t)cJSON_GetObjectItem(house, "building")->valueint;
        const cJSON *const lights = cJSON_GetObjectItem(house, "lights");
        if (!conformance_patched(&api_village_lights_codec, &api_village_lights_default, lights, &added->lights)) {
            return false;
        }
    }
    return true;
}

bool conformance_lights_config_of(const cJSON *const patch, const cJSON *const houses, LightsConfig *const out) {
    ApiLightsConfig settings;
    if (!conformance_patched(&api_lights_config_codec, &api_lights_config_default, patch, &settings)) return false;
    *out = (LightsConfig){
        .wled = settings.wled,
        .has_location = settings.has_location,
        .location = settings.location,
        .moments = settings.moments,
    };
    return conformance_houses(houses, out);
}
