/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdarg.h>
#include <stdio.h>
#include <string.h>

#include "lights.h"

#define LIGHTS_ITEM_SIZE 192
#define LIGHTS_FLASH_EFFECT "Blink"
#define LIGHTS_FLASH_FALLBACK 1
#define LIGHTS_FLASH_BRIGHTNESS 255
#define LIGHTS_FLASH_SPEED 255
#define LIGHTS_SPEED 128
#define LIGHTS_INTENSITY 128
#define LIGHTS_SOLID 0
#define LIGHTS_FULL 255

#define LIGHTS_START_SIZE 32

static const char lights_message_end[] = "]}";

typedef struct LightsLookText {
    uint8_t brightness;
    uint8_t color[4];
    size_t color_count;
    int effect;
    uint8_t speed;
} LightsLookText;

typedef struct LightsText {
    char *out;
    size_t length;
    size_t limit;
    bool items;
    uint8_t fade;
} LightsText;

static void lights_expire_finds(Lights *const lights, const int64_t now_ms) {
    for (uint8_t id = 0; id < lights->config.houses_count; id++) {
        if (!lights->finding[id] || now_ms < lights->find_until_ms[id]) continue;
        lights->finding[id] = false;
        lights->pending[id] |= LIGHTS_PENDING_ON | LIGHTS_PENDING_LOOK;
    }
}

static int lights_effect_or(const LightsEffects *const effects, const char *const name, const int fallback) {
    const int id = lights_effect_id(effects, name);
    return id == LIGHTS_EFFECT_NONE ? fallback : id;
}

static LightsLookText lights_look_text(const Lights *const lights, const uint8_t id) {
    if (lights->finding[id]) {
        return (LightsLookText){
            .brightness = LIGHTS_FLASH_BRIGHTNESS,
            .color = {LIGHTS_FULL, LIGHTS_FULL, LIGHTS_FULL, LIGHTS_FULL},
            .color_count = 4,
            .effect = lights_effect_or(&lights->effects, LIGHTS_FLASH_EFFECT, LIGHTS_FLASH_FALLBACK),
            .speed = LIGHTS_FLASH_SPEED,
        };
    }
    const ApiLightsLook *const look = &lights->config.houses[id].lights.look;
    const int16_t party = lights->party_effect[id];
    LightsLookText text = {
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

__attribute__((format(printf, 3, 4))) static size_t lights_append(
    char *const item,
    const size_t length,
    const char *const format,
    ...
) {
    if (length >= LIGHTS_ITEM_SIZE) return length;
    va_list args;
    va_start(args, format);
    const int written = vsnprintf(item + length, LIGHTS_ITEM_SIZE - length, format, args);
    va_end(args);
    return written < 0 ? length : length + (size_t)written;
}

static size_t lights_color_text(char *const item, size_t length, const LightsLookText *const look) {
    length = lights_append(item, length, ",\"col\":[[");
    for (size_t i = 0; i < look->color_count; i++) {
        length = lights_append(item, length, i == 0 ? "%u" : ",%u", look->color[i]);
    }
    return lights_append(item, length, "]]");
}

static size_t lights_look_item(char *const item, size_t length, const LightsLookText *const look) {
    length = lights_append(item, length, ",\"bri\":%u", look->brightness);
    length = lights_color_text(item, length, look);
    return lights_append(item, length, ",\"fx\":%d,\"sx\":%u,\"ix\":%u", look->effect, look->speed, LIGHTS_INTENSITY);
}

static size_t lights_item(const Lights *const lights, const uint8_t id, char *const item) {
    const uint8_t pending = lights->pending[id];
    if (pending & LIGHTS_PENDING_CLEAR) return lights_append(item, 0, "{\"id\":%u,\"stop\":0}", id);
    size_t length = lights_append(item, 0, "{\"id\":%u", id);
    if (pending & LIGHTS_PENDING_BOUNDS) {
        const ApiVillageLights *const house = &lights->config.houses[id].lights;
        const unsigned stop = (unsigned)house->first_led + house->led_count;
        length = lights_append(item, length, ",\"start\":%u,\"stop\":%u", house->first_led, stop);
        length = lights_append(item, length, ",\"grp\":1,\"spc\":0,\"of\":0");
    }
    if (pending & LIGHTS_PENDING_ON) {
        length = lights_append(item, length, ",\"on\":%s", lights_shown_on(lights, id) ? "true" : "false");
    }
    if (pending & LIGHTS_PENDING_LOOK) {
        const LightsLookText look = lights_look_text(lights, id);
        length = lights_look_item(item, length, &look);
    }
    return lights_append(item, length, "}");
}

static bool lights_add(LightsText *const text, const char *const item, const size_t item_length) {
    const size_t comma = text->items ? 1 : 0;
    if (text->length + comma + item_length + strlen(lights_message_end) > text->limit) return false;
    if (comma) text->out[text->length++] = ',';
    memcpy(text->out + text->length, item, item_length);
    text->length += item_length;
    text->items = true;
    return true;
}

static bool lights_add_segment(Lights *const lights, LightsText *const text, const uint8_t id) {
    char item[LIGHTS_ITEM_SIZE];
    const size_t length = lights_item(lights, id, item);
    if (!lights_add(text, item, length)) return false;
    lights->pending[id] = 0;
    return true;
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

static void lights_pack(Lights *const lights, LightsText *const text) {
    for (uint8_t id = 0; id < LIGHTS_HOUSE_LIMIT; id++) {
        if (!lights->pending[id] || lights_is_clear(lights, id) || lights->fade[id] != text->fade) continue;
        if (!lights_add_segment(lights, text, id)) return;
    }
    for (int id = LIGHTS_HOUSE_LIMIT - 1; id >= 0; id--) {
        if (!lights_is_clear(lights, (uint8_t)id)) continue;
        if (!lights_add_segment(lights, text, (uint8_t)id)) return;
    }
}

size_t lights_next_message(Lights *const lights, const int64_t now_ms, char *const out, const size_t size) {
    if (!lights->connected || size == 0) return 0;
    lights_expire_finds(lights, now_ms);
    const size_t room = size - 1 < LIGHTS_MESSAGE_LIMIT ? size - 1 : LIGHTS_MESSAGE_LIMIT;
    const uint8_t fade = lights_first_fade(lights);
    char start_text[LIGHTS_START_SIZE];
    const int written = snprintf(start_text, sizeof(start_text), "{\"on\":true,\"tt\":%u,\"seg\":[", fade);
    const size_t start = written < 0 ? 0 : (size_t)written;
    if (start == 0 || room < start + strlen(lights_message_end)) return 0;
    memcpy(out, start_text, start);
    LightsText text = {.out = out, .length = start, .limit = room, .items = false, .fade = fade};
    lights_pack(lights, &text);
    if (!text.items) return 0;
    memcpy(out + text.length, lights_message_end, sizeof(lights_message_end));
    return text.length + strlen(lights_message_end);
}
