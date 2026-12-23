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

bool village_saved_read(
    ApiCodecReader *const reader,
    const int version,
    VillageConfig *const out,
    ApiError *const error
) {
    return api_codec_read_saved(&village_saved, reader, version, out, error) && village_saved_check(out, error);
}

bool village_saved_parse(const char *const text, VillageConfig *const out, ApiError *const error) {
    return api_codec_parse_saved(&village_saved, text, out, error) && village_saved_check(out, error);
}

bool village_saved_write(const VillageConfig *const config, ApiCodecWriter *const writer) {
    return api_codec_write_saved(&village_saved, config, writer) && api_codec_writer_end(writer);
}

char *village_saved_print(const VillageConfig *const config) {
    return api_codec_print_saved(&village_saved, config);
}
