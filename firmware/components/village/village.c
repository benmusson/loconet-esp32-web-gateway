/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village.h"

void village_default_config(VillageConfig *const out) {
    *out = api_village_config_default;
}

static bool village_id_repeats(const VillageConfig *const config, const size_t index) {
    for (size_t i = 0; i < index; i++) {
        if (config->buildings[i].id == config->buildings[index].id) return true;
    }
    return false;
}

const char *village_config_problem(const VillageConfig *const config) {
    for (size_t i = 1; i < config->buildings_count; i++) {
        if (village_id_repeats(config, i)) return "Two buildings share an id";
    }
    return NULL;
}
