/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_saved.h"

#include "village_pack.h"

#include <stdio.h>

bool village_saved_parse(const char *const text, VillageConfig *const out, ApiError *const error) {
    cJSON *const json = cJSON_Parse(text);
    if (!json) {
        snprintf(error->message, sizeof(error->message), "not JSON");
        return false;
    }
    const bool read = village_saved_migrate(json, error) && api_village_config_from_json_lenient(json, out, error);
    cJSON_Delete(json);
    if (!read) return false;
    const char *const problem = village_config_problem(out);
    if (!problem) return true;
    snprintf(error->message, sizeof(error->message), "%s", problem);
    return false;
}

char *village_saved_print(const VillageConfig *const config) {
    cJSON *const json = api_village_config_to_json(config);
    village_pack(json);
    cJSON_AddNumberToObject(json, "version", VILLAGE_SAVED_VERSION);
    return api_codec_print(json);
}
