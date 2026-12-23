/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_saved.h"

#include <stdio.h>

#include "village_pack.h"

const ApiCodecSaved village_saved = {
    .type = &api_village_config_codec,
    .version = VILLAGE_SAVED_VERSION,
    .pack = village_pack,
};

bool village_saved_check(const VillageConfig *const config, ApiError *const error) {
    const char *const problem = village_config_problem(config);
    if (!problem) return true;
    snprintf(error->message, sizeof(error->message), "%s", problem);
    return false;
}

bool village_saved_parse(const char *const text, VillageConfig *const out, ApiError *const error) {
    return api_codec_parse_saved(&village_saved, text, out, error) && village_saved_check(out, error);
}

char *village_saved_print(const VillageConfig *const config) {
    return api_codec_print_saved(&village_saved, config);
}
