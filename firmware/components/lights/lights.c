/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights.h"

#include <string.h>

#define LIGHTS_SETUP (LIGHTS_PENDING_BOUNDS | LIGHTS_PENDING_ON | LIGHTS_PENDING_LOOK)

void lights_default_config(LightsConfig *const out) {
    *out = (LightsConfig){.wled = api_lights_config_default.wled, .houses_count = 0};
}

static uint8_t lights_house_count(const Lights *const lights) {
    return (uint8_t)lights->config.houses_count;
}

static uint8_t lights_segment_limit(const Lights *const lights) {
    const int64_t limit = lights->board.segment_limit;
    return limit < LIGHTS_HOUSE_LIMIT ? (uint8_t)limit : LIGHTS_HOUSE_LIMIT;
}

static void lights_set_up(Lights *const lights) {
    memset(lights->pending, 0, sizeof(lights->pending));
    if (!lights->connected) return;
    for (uint8_t id = 0; id < lights_house_count(lights); id++) lights->pending[id] = LIGHTS_SETUP;
    for (uint8_t id = lights_house_count(lights); id < lights_segment_limit(lights); id++) {
        lights->pending[id] = LIGHTS_PENDING_CLEAR;
    }
}

static void lights_stop_finding(Lights *const lights) {
    memset(lights->finding, 0, sizeof(lights->finding));
}

void lights_init(Lights *const lights, const LightsConfig *const config) {
    memset(lights, 0, sizeof(*lights));
    lights->config = *config;
    lights->village_on = true;
    for (uint8_t i = 0; i < LIGHTS_HOUSE_LIMIT; i++) lights->house_on[i] = true;
}

static int lights_house_index(const LightsConfig *const config, const uint16_t building) {
    for (size_t i = 0; i < config->houses_count; i++) {
        if (config->houses[i].building == building) return (int)i;
    }
    return -1;
}

static void lights_keep_switches(Lights *const lights, const LightsConfig *const config) {
    bool on[LIGHTS_HOUSE_LIMIT];
    for (size_t i = 0; i < config->houses_count; i++) {
        const int before = lights_house_index(&lights->config, config->houses[i].building);
        on[i] = before < 0 || lights->house_on[before];
    }
    for (uint8_t i = 0; i < LIGHTS_HOUSE_LIMIT; i++) lights->house_on[i] = i >= config->houses_count || on[i];
}

void lights_configure(Lights *const lights, const LightsConfig *const config) {
    lights_keep_switches(lights, config);
    lights->config = *config;
    lights_stop_finding(lights);
    lights_set_up(lights);
}

void lights_connected(Lights *const lights, const ApiLightsBoard *const board) {
    lights->connected = true;
    lights->board = *board;
    lights_set_up(lights);
}

void lights_disconnected(Lights *const lights) {
    lights->connected = false;
    lights_stop_finding(lights);
    lights_set_up(lights);
}

static void lights_mark(Lights *const lights, const uint8_t id, const uint8_t pending) {
    if (lights->connected) lights->pending[id] |= pending;
}

void lights_switch(Lights *const lights, const bool on) {
    lights->village_on = on;
    for (uint8_t id = 0; id < lights_house_count(lights); id++) lights_mark(lights, id, LIGHTS_PENDING_ON);
}

bool lights_switch_house(Lights *const lights, const uint16_t building, const bool on) {
    const int index = lights_house_index(&lights->config, building);
    if (index < 0) return false;
    lights->house_on[index] = on;
    lights_mark(lights, (uint8_t)index, LIGHTS_PENDING_ON);
    return true;
}

LightsFindResult lights_find(Lights *const lights, const uint16_t building, const int64_t now_ms) {
    const int index = lights_house_index(&lights->config, building);
    if (index < 0) return LIGHTS_FIND_NO_HOUSE;
    if (!lights->connected) return LIGHTS_FIND_NOT_CONNECTED;
    lights->finding[index] = true;
    lights->find_until_ms[index] = now_ms + LIGHTS_FIND_MS;
    lights_mark(lights, (uint8_t)index, LIGHTS_PENDING_ON | LIGHTS_PENDING_LOOK);
    return LIGHTS_FIND_STARTED;
}

void lights_status(const Lights *const lights, ApiLightsStatus *const out) {
    *out = (ApiLightsStatus){
        .connected = lights->connected,
        .on = lights->village_on,
        .houses_count = lights_house_count(lights),
        .has_board = lights->connected,
    };
    for (uint8_t i = 0; i < lights_house_count(lights); i++) {
        out->houses[i] =
            (ApiLightsStatusHousesItem){.building = lights->config.houses[i].building, .on = lights->house_on[i]};
    }
    if (lights->connected) out->board = lights->board;
}
