/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>

#include "lights.h"

#define LIGHTS_TEXT(value) #value
#define LIGHTS_NUMBER_TEXT(value) LIGHTS_TEXT(value)

static uint32_t lights_house_end(const LightsHouse *const house) {
    return (uint32_t)house->lights.first_led + house->lights.led_count;
}

static bool lights_houses_overlap(const LightsHouse *const a, const LightsHouse *const b) {
    return a->lights.first_led < lights_house_end(b) && b->lights.first_led < lights_house_end(a);
}

static bool lights_any_overlap(const LightsConfig *const config) {
    for (size_t i = 0; i < config->houses_count; i++) {
        for (size_t j = i + 1; j < config->houses_count; j++) {
            if (lights_houses_overlap(&config->houses[i], &config->houses[j])) return true;
        }
    }
    return false;
}

static bool lights_any_past(const LightsConfig *const config, const int64_t led_count) {
    for (size_t i = 0; i < config->houses_count; i++) {
        if (lights_house_end(&config->houses[i]) > led_count) return true;
    }
    return false;
}

static int lights_by_first_led(const void *const a, const void *const b) {
    const LightsHouse *const left = a;
    const LightsHouse *const right = b;
    if (left->lights.first_led != right->lights.first_led) {
        return left->lights.first_led < right->lights.first_led ? -1 : 1;
    }
    return left->building < right->building ? -1 : left->building > right->building;
}

const char *lights_config_compose(
    const ApiLightsConfig *const settings,
    const ApiVillageConfig *const village,
    LightsConfig *const out
) {
    *out = (LightsConfig){
        .wled = settings->wled,
        .has_location = settings->has_location,
        .location = settings->location,
        .moments = settings->moments,
        .houses_count = 0,
    };
    for (size_t i = 0; i < village->buildings_count; i++) {
        const ApiVillageBuilding *const building = &village->buildings[i];
        if (!building->has_lights) continue;
        if (out->houses_count == LIGHTS_HOUSE_LIMIT)
            return "More than " LIGHTS_NUMBER_TEXT(API_LIGHTS_HOUSE_LIMIT) " buildings have lights";
        out->houses[out->houses_count++] = (LightsHouse){.building = building->id, .lights = building->lights};
    }
    qsort(out->houses, out->houses_count, sizeof(LightsHouse), lights_by_first_led);
    return NULL;
}

const char *lights_wled_problem(const ApiLightsWled *const wled) {
    if (wled->enabled && wled->address[0] == '\0') return "Enter the board’s address";
    return NULL;
}

const char *lights_config_problem(const LightsConfig *const config, const ApiLightsBoard *const board) {
    const char *const wled = lights_wled_problem(&config->wled);
    if (wled) return wled;
    if (lights_any_overlap(config)) return "Two houses share LEDs";
    if (!board) return NULL;
    if (lights_any_past(config, board->led_count)) return "A house goes past the board's last LED";
    if ((int64_t)config->houses_count > board->segment_limit) return "More houses than the board has segments";
    return NULL;
}
