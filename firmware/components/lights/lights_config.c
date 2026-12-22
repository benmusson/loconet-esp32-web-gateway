/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights.h"

static uint32_t lights_house_end(const LightsHouse *const house) {
    return (uint32_t)house->first_led + house->led_count;
}

static bool lights_houses_overlap(const LightsHouse *const a, const LightsHouse *const b) {
    return a->first_led < lights_house_end(b) && b->first_led < lights_house_end(a);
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

const char *lights_config_problem(const LightsConfig *const config, const ApiLightsBoard *const board) {
    if (config->wled.enabled && config->wled.address[0] == '\0') return "Enter the board’s address";
    if (lights_any_overlap(config)) return "Two houses share LEDs";
    if (!board) return NULL;
    if (lights_any_past(config, board->led_count)) return "A house goes past the board's last LED";
    if ((int64_t)config->houses_count > board->segment_limit) return "More houses than the board has segments";
    return NULL;
}
