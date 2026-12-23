/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "lights.h"

#define LIGHTS_FLASH_EFFECT "Blink"
#define LIGHTS_FLASH_FALLBACK 1
#define LIGHTS_FLASH_BRIGHTNESS 255
#define LIGHTS_FLASH_SPEED 255
#define LIGHTS_SPEED 128
#define LIGHTS_INTENSITY 128
#define LIGHTS_SOLID 0
#define LIGHTS_FULL 255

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
    ApiCodecWriter *writer;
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

static void lights_color(ApiCodecObject *const item, const LightsLookText *const look) {
    api_codec_object_key(item, "col");
    api_codec_write_raw(item->writer, "[[", 2);
    for (size_t i = 0; i < look->color_count; i++) {
        if (i > 0) api_codec_write_raw(item->writer, ",", 1);
        api_codec_write_number(item->writer, look->color[i]);
    }
    api_codec_write_raw(item->writer, "]]", 2);
}

static void lights_look_members(ApiCodecObject *const item, const LightsLookText *const look) {
    api_codec_object_number(item, "bri", look->brightness);
    lights_color(item, look);
    api_codec_object_number(item, "fx", look->effect);
    api_codec_object_number(item, "sx", look->speed);
    api_codec_object_number(item, "ix", LIGHTS_INTENSITY);
}

static void lights_bounds_members(ApiCodecObject *const item, const ApiVillageLights *const house) {
    api_codec_object_number(item, "start", house->first_led);
    api_codec_object_number(item, "stop", house->first_led + house->led_count);
    api_codec_object_number(item, "grp", 1);
    api_codec_object_number(item, "spc", 0);
    api_codec_object_number(item, "of", 0);
}

static void lights_item(const Lights *const lights, const uint8_t id, ApiCodecWriter *const writer) {
    const uint8_t pending = lights->pending[id];
    ApiCodecObject item = api_codec_object_begin(writer);
    api_codec_object_number(&item, "id", id);
    if (pending & LIGHTS_PENDING_CLEAR) {
        api_codec_object_number(&item, "stop", 0);
        api_codec_object_end(&item);
        return;
    }
    if (pending & LIGHTS_PENDING_BOUNDS) lights_bounds_members(&item, &lights->config.houses[id].lights);
    if (pending & LIGHTS_PENDING_ON) api_codec_object_bool(&item, "on", lights_shown_on(lights, id));
    if (pending & LIGHTS_PENDING_LOOK) {
        const LightsLookText look = lights_look_text(lights, id);
        lights_look_members(&item, &look);
    }
    api_codec_object_end(&item);
}

static bool lights_take(void *const context, const char *const part, const size_t length) {
    LightsText *const text = context;
    if (text->length + length + strlen(lights_message_end) > text->limit) return false;
    memcpy(text->out + text->length, part, length);
    text->length += length;
    return true;
}

static bool lights_add_segment(Lights *const lights, LightsText *const text, const uint8_t id) {
    const size_t before = text->length;
    api_codec_writer_init(text->writer, lights_take, text);
    if (text->items) api_codec_write_raw(text->writer, ",", 1);
    lights_item(lights, id, text->writer);
    if (!api_codec_writer_end(text->writer)) {
        text->length = before;
        return false;
    }
    text->items = true;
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

static bool lights_start(LightsText *const text) {
    api_codec_writer_init(text->writer, lights_take, text);
    ApiCodecObject message = api_codec_object_begin(text->writer);
    api_codec_object_bool(&message, "on", true);
    api_codec_object_number(&message, "tt", text->fade);
    api_codec_object_key(&message, "seg");
    api_codec_write_raw(text->writer, "[", 1);
    return api_codec_writer_end(text->writer);
}

size_t lights_next_message(
    Lights *const lights,
    const int64_t now_ms,
    ApiCodecWriter *const writer,
    char *const out,
    const size_t size
) {
    if (!lights->connected || size == 0) return 0;
    lights_expire_finds(lights, now_ms);
    LightsText text = {
        .out = out,
        .length = 0,
        .limit = size - 1 < LIGHTS_MESSAGE_LIMIT ? size - 1 : LIGHTS_MESSAGE_LIMIT,
        .items = false,
        .fade = lights_first_fade(lights),
        .writer = writer,
    };
    if (!lights_start(&text)) return 0;
    lights_pack(lights, &text);
    if (!text.items) return 0;
    memcpy(out + text.length, lights_message_end, sizeof(lights_message_end));
    return text.length + strlen(lights_message_end);
}
