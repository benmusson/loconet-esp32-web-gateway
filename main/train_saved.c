/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_saved.h"

#include <stdio.h>

#include "api_map_train.h"

bool train_saved_parse(const char *const text, TrainConfig *const out, ApiError *const error) {
    cJSON *const json = cJSON_Parse(text);
    if (!json) {
        snprintf(error->message, sizeof(error->message), "not JSON");
        return false;
    }
    ApiTrainConfig wire;
    const bool read = train_saved_migrate(json, error) && api_train_config_from_json_lenient(json, &wire, error);
    cJSON_Delete(json);
    if (!read) return false;
    api_map_train_config_from_wire(&wire, out);
    if (train_config_valid(out)) return true;
    snprintf(error->message, sizeof(error->message), "two zones share a sensor, or the dwell times are reversed");
    return false;
}

char *train_saved_print(const TrainConfig *const config) {
    ApiTrainConfig wire;
    api_map_train_config(config, &wire);
    cJSON *const json = api_train_config_to_json(&wire);
    cJSON_AddNumberToObject(json, "version", TRAIN_SAVED_VERSION);
    char *const text = cJSON_PrintUnformatted(json);
    cJSON_Delete(json);
    return text;
}
