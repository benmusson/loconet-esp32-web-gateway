/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>

#include "lights_saved.h"

#define LIGHTS_SAVED_FIRST_VERSION 1

static int lights_saved_version(const cJSON *const json) {
    const cJSON *const version = cJSON_GetObjectItemCaseSensitive(json, "version");
    return cJSON_IsNumber(version) ? version->valueint : LIGHTS_SAVED_FIRST_VERSION;
}

bool lights_saved_migrate(cJSON *const json, ApiError *const error) {
    if (!cJSON_IsObject(json)) {
        snprintf(error->message, sizeof(error->message), "not an object");
        return false;
    }
    const int version = lights_saved_version(json);
    if (version < LIGHTS_SAVED_FIRST_VERSION || version > LIGHTS_SAVED_VERSION) {
        snprintf(error->message, sizeof(error->message), "version %d is unknown to this firmware", version);
        return false;
    }
    cJSON_DeleteItemFromObjectCaseSensitive(json, "version");
    return true;
}
