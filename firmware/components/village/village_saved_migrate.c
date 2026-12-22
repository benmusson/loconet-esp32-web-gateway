/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>

#include "village_pack.h"
#include "village_saved.h"

#define VILLAGE_SAVED_FIRST_VERSION 1

static int village_saved_version(const cJSON *const json) {
    const cJSON *const version = cJSON_GetObjectItemCaseSensitive(json, "version");
    return cJSON_IsNumber(version) ? version->valueint : VILLAGE_SAVED_FIRST_VERSION;
}

bool village_saved_migrate(cJSON *const json, ApiError *const error) {
    if (!cJSON_IsObject(json)) {
        snprintf(error->message, sizeof(error->message), "not an object");
        return false;
    }
    const int version = village_saved_version(json);
    if (version < VILLAGE_SAVED_FIRST_VERSION || version > VILLAGE_SAVED_VERSION) {
        snprintf(error->message, sizeof(error->message), "version %d is unknown to this firmware", version);
        return false;
    }
    if (version >= VILLAGE_SAVED_PACKED_VERSION) village_unpack(json);
    cJSON_DeleteItemFromObjectCaseSensitive(json, "version");
    return true;
}
