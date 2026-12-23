/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "conformance.h"
#include "conformance_values.h"
#include "json_codec.h"

#define CONFORMANCE_NAME_SIZE 128

typedef struct ConformanceLights {
    Lights lights;
    int64_t now_ms;
    const char *answer;
} ConformanceLights;

static ConformanceLights conformance_village;

static const char *const conformance_answers[] = {
    [LIGHTS_HOUSE_STARTED] = "started",
    [LIGHTS_HOUSE_MISSING] = "missing",
    [LIGHTS_HOUSE_NOT_CONNECTED] = "not_connected",
};

static int64_t conformance_number(const cJSON *const object, const char *const name, const int64_t otherwise) {
    const cJSON *const number = cJSON_GetObjectItem(object, name);
    return cJSON_IsNumber(number) ? (int64_t)number->valuedouble : otherwise;
}

static void conformance_connect(Lights *const lights, const cJSON *const board, const cJSON *const effects) {
    ApiLightsBoard read = {
        .led_count = conformance_number(board, "led_count", 0),
        .segment_limit = conformance_number(board, "segment_limit", 0),
    };
    const cJSON *const version = cJSON_GetObjectItem(board, "version");
    if (cJSON_IsString(version)) snprintf(read.version, sizeof(read.version), "%s", version->valuestring);
    char *const names = cJSON_PrintUnformatted(effects);
    if (names) lights_effects_parse(names, &lights->effects);
    free(names);
    lights_connected(lights, &read);
}

static LightsMomentsClock conformance_clock(const cJSON *const clock) {
    const cJSON *const known = cJSON_GetObjectItem(clock, "known");
    return (LightsMomentsClock){
        .now_ms = conformance_number(clock, "now_ms", 0),
        .known = cJSON_IsTrue(known),
        .day = (int32_t)conformance_number(clock, "day", 0),
        .minute = (int16_t)conformance_number(clock, "minute", 0),
        .sunset = (int16_t)conformance_number(clock, "sunset", LIGHTS_MOMENTS_NO_TIME),
        .cloud_cover = (int8_t)conformance_number(clock, "cloud_cover", LIGHTS_MOMENTS_NO_CLOUD),
    };
}

static void conformance_switch(Lights *const lights, const cJSON *const step) {
    const bool on = cJSON_IsTrue(cJSON_GetObjectItem(step, "switch"));
    const cJSON *const building = cJSON_GetObjectItem(step, "building");
    if (cJSON_IsNumber(building)) {
        lights_switch_house(lights, (uint16_t)building->valueint, on);
    } else {
        lights_switch(lights, on);
    }
}

static void conformance_lights_step(ConformanceLights *const world, const cJSON *const step) {
    Lights *const lights = &world->lights;
    world->now_ms = conformance_number(step, "at", world->now_ms);
    world->answer = NULL;
    const cJSON *const find = cJSON_GetObjectItem(step, "find");
    const cJSON *const party = cJSON_GetObjectItem(step, "party");
    if (cJSON_GetObjectItem(step, "connect")) {
        conformance_connect(lights, cJSON_GetObjectItem(step, "connect"), cJSON_GetObjectItem(step, "effects"));
    } else if (cJSON_GetObjectItem(step, "disconnect")) {
        lights_disconnected(lights);
    } else if (cJSON_GetObjectItem(step, "switch")) {
        conformance_switch(lights, step);
    } else if (cJSON_IsNumber(find)) {
        world->answer = conformance_answers[lights_find(lights, (uint16_t)find->valueint, world->now_ms)];
    } else if (cJSON_IsNumber(party)) {
        world->answer = conformance_answers[lights_party(lights, (uint16_t)party->valueint, world->now_ms)];
    } else if (cJSON_GetObjectItem(step, "clock")) {
        const LightsMomentsClock clock = conformance_clock(cJSON_GetObjectItem(step, "clock"));
        lights_tick_moments(lights, &clock);
    }
}

static cJSON *conformance_lights_actual(const ConformanceLights *const world) {
    static ApiLightsStatus status;
    lights_status(&world->lights, &status);
    cJSON *const actual = cJSON_CreateObject();
    cJSON_AddItemToObject(actual, "lights", json_of(&api_lights_status_codec, &status));
    cJSON_AddItemToObject(actual, "answer", world->answer ? cJSON_CreateString(world->answer) : cJSON_CreateNull());
    return actual;
}

static void conformance_lights_scenario(Conformance *const run, const cJSON *const scenario) {
    const char *const name = cJSON_GetObjectItem(scenario, "name")->valuestring;
    static LightsConfig config;
    if (!conformance_lights_config_of(
            cJSON_GetObjectItem(scenario, "settings"),
            cJSON_GetObjectItem(scenario, "houses"),
            &config
        )) {
        conformance_check(run, false, name, "the settings don't read");
        return;
    }
    ConformanceLights *const world = &conformance_village;
    lights_init(&world->lights, &config, (uint32_t)cJSON_GetObjectItem(scenario, "seed")->valuedouble);
    world->now_ms = 0;
    int index = 0;
    const cJSON *step;
    cJSON_ArrayForEach(step, cJSON_GetObjectItem(scenario, "steps")) {
        conformance_lights_step(world, step);
        const cJSON *const expected = cJSON_GetObjectItem(step, "expect");
        if (expected || run->print) {
            cJSON *const actual = conformance_lights_actual(world);
            char label[CONFORMANCE_NAME_SIZE];
            snprintf(label, sizeof(label), "%s, step %d", name, index);
            if (expected) conformance_match(run, label, expected, actual);
            if (run->print) {
                char *const text = cJSON_PrintUnformatted(actual);
                printf("%s: %s\n", label, text);
                free(text);
            }
            cJSON_Delete(actual);
        }
        index++;
    }
}

void conformance_lights(Conformance *const run, const cJSON *const vectors) {
    const cJSON *scenario;
    cJSON_ArrayForEach(scenario, vectors) conformance_lights_scenario(run, scenario);
}
