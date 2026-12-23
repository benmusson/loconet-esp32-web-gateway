/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_saved.h"

#include <stdio.h>

const ApiCodecSaved train_saved = {.type = &api_train_config_codec, .version = TRAIN_SAVED_VERSION, .pack = NULL};

bool train_saved_check(const TrainConfig *const config, ApiError *const error) {
    const char *const problem = train_config_problem(config);
    if (!problem) return true;
    snprintf(error->message, sizeof(error->message), "%s", problem);
    return false;
}

bool train_saved_parse(const char *const text, TrainConfig *const out, ApiError *const error) {
    return api_codec_parse_saved(&train_saved, text, out, error) && train_saved_check(out, error);
}

char *train_saved_print(const TrainConfig *const config) {
    return api_codec_print_saved(&train_saved, config);
}
