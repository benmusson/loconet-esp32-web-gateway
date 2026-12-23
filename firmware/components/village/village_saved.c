/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_saved.h"

#include "village_pack.h"

static const char *village_saved_problem(const void *const value) {
    return village_config_problem(value);
}

const ApiCodecSaved village_saved = {
    .type = &api_village_config_codec,
    .version = VILLAGE_SAVED_VERSION,
    .pack = village_pack,
    .problem = village_saved_problem,
};
