/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_saved.h"

static const char *train_saved_problem(const void *const value) {
    return train_config_problem(value);
}

const ApiCodecSaved train_saved = {
    .type = &api_train_config_codec,
    .version = TRAIN_SAVED_VERSION,
    .pack = NULL,
    .problem = train_saved_problem,
};
