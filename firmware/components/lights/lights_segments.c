/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "lights.h"

#define LIGHTS_FLASH_EFFECT "Blink"
#define LIGHTS_FLASH_FALLBACK 1
#define LIGHTS_FLASH_BRIGHTNESS 255
#define LIGHTS_FLASH_SPEED 255
#define LIGHTS_SPEED 128
#define LIGHTS_SOLID 0
#define LIGHTS_FULL 255

typedef enum LightsPass {
    LIGHTS_PASS_SET = 0,
    LIGHTS_PASS_CLEAR,
    LIGHTS_PASS_DONE,
} LightsPass;

typedef struct LightsWalk {
    Lights *lights;
    uint8_t fade;
    LightsPass pass;
    int next;
    uint8_t given;
} LightsWalk;

static void lights_expire_finds(Lights *const lights, const int64_t now_ms) {
    for (uint8_t id = 0; id < lights->config.houses_count; id++) {
        if (!lights->finding[id] || now_ms < lights->find_until_ms[id]) continue;
        lights->finding[id] = false;
        lights->pending[id] |= LIGHTS_PENDING_ON | LIGHTS_PENDING_LOOK;
    }
}

static int lights_effect_or(const WledEffects *const effects, const char *const name, const int fallback) {
    const int id = wled_effect_id(effects, name);
    return id == WLED_EFFECT_NONE ? fallback : id;
}

static WledLook lights_look(const Lights *const lights, const uint8_t id) {
    if (lights->finding[id]) {
        return (WledLook){
            .brightness = LIGHTS_FLASH_BRIGHTNESS,
            .color = {LIGHTS_FULL, LIGHTS_FULL, LIGHTS_FULL, LIGHTS_FULL},
            .color_count = WLED_COLOR_LIMIT,
            .effect = lights_effect_or(&lights->effects, LIGHTS_FLASH_EFFECT, LIGHTS_FLASH_FALLBACK),
            .speed = LIGHTS_FLASH_SPEED,
        };
    }
    const ApiLightsLook *const look = &lights->config.houses[id].lights.look;
    const int16_t party = lights->party_effect[id];
    WledLook text = {
        .brightness = look->brightness,
        .color_count = look->color_count,
        .effect = party != LIGHTS_NO_PARTY ? party : lights_effect_or(&lights->effects, look->effect, LIGHTS_SOLID),
        .speed = LIGHTS_SPEED,
    };
    memcpy(text.color, look->color, sizeof(text.color));
    return text;
}

static bool lights_shown_on(const Lights *const lights, const uint8_t id) {
    return lights->finding[id] || (lights->village_on && lights->house_on[id]);
}

static WledSegment lights_segment(const Lights *const lights, const uint8_t id) {
    const uint8_t pending = lights->pending[id];
    if (pending & LIGHTS_PENDING_CLEAR) return (WledSegment){.id = id, .clear = true};
    const ApiVillageLights *const house = &lights->config.houses[id].lights;
    WledSegment segment = {
        .id = id,
        .has_bounds = (pending & LIGHTS_PENDING_BOUNDS) != 0,
        .start = house->first_led,
        .stop = (uint16_t)(house->first_led + house->led_count),
        .has_on = (pending & LIGHTS_PENDING_ON) != 0,
        .on = lights_shown_on(lights, id),
        .has_look = (pending & LIGHTS_PENDING_LOOK) != 0,
    };
    if (segment.has_look) segment.look = lights_look(lights, id);
    return segment;
}

static bool lights_is_clear(const Lights *const lights, const uint8_t id) {
    return (lights->pending[id] & LIGHTS_PENDING_CLEAR) != 0;
}

static uint8_t lights_first_fade(const Lights *const lights) {
    for (uint8_t id = 0; id < LIGHTS_HOUSE_LIMIT; id++) {
        if (lights->pending[id] && !lights_is_clear(lights, id)) return lights->fade[id];
    }
    return LIGHTS_TRANSITION;
}

static bool lights_wanted(const LightsWalk *const walk, const uint8_t id) {
    const Lights *const lights = walk->lights;
    if (walk->pass == LIGHTS_PASS_CLEAR) return lights_is_clear(lights, id);
    return lights->pending[id] && !lights_is_clear(lights, id) && lights->fade[id] == walk->fade;
}

static void lights_turn(LightsWalk *const walk) {
    walk->pass = walk->pass == LIGHTS_PASS_SET ? LIGHTS_PASS_CLEAR : LIGHTS_PASS_DONE;
    walk->next = LIGHTS_HOUSE_LIMIT - 1;
}

static bool lights_next_segment(void *const context, WledSegment *const out) {
    LightsWalk *const walk = context;
    while (walk->pass != LIGHTS_PASS_DONE) {
        const bool inside = walk->pass == LIGHTS_PASS_SET ? walk->next < LIGHTS_HOUSE_LIMIT : walk->next >= 0;
        if (!inside) {
            lights_turn(walk);
            continue;
        }
        const uint8_t id = (uint8_t)walk->next;
        walk->next += walk->pass == LIGHTS_PASS_SET ? 1 : -1;
        if (!lights_wanted(walk, id)) continue;
        walk->given = id;
        *out = lights_segment(walk->lights, id);
        return true;
    }
    return false;
}

static void lights_segment_sent(void *const context) {
    const LightsWalk *const walk = context;
    walk->lights->pending[walk->given] = 0;
}

size_t lights_next_message(Lights *const lights, const int64_t now_ms, char *const out, const size_t size) {
    if (!lights->connected) return 0;
    lights_expire_finds(lights, now_ms);
    LightsWalk walk = {.lights = lights, .fade = lights_first_fade(lights), .pass = LIGHTS_PASS_SET, .next = 0};
    const WledSegments segments = {.next = lights_next_segment, .sent = lights_segment_sent, .context = &walk};
    return wled_message(walk.fade, &segments, out, size);
}
