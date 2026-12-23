/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "wled_message.h"

#include <string.h>

#define WLED_INTENSITY 128

static const char wled_message_end[] = "]}";

typedef struct WledText {
    char *out;
    size_t length;
    size_t limit;
    bool items;
    ApiCodecWriter *writer;
} WledText;

static void wled_color(ApiCodecObject *const item, const WledLook *const look) {
    api_codec_object_key(item, "col");
    api_codec_write_raw(item->writer, "[[", 2);
    for (size_t i = 0; i < look->color_count; i++) {
        if (i > 0) api_codec_write_raw(item->writer, ",", 1);
        api_codec_write_number(item->writer, look->color[i]);
    }
    api_codec_write_raw(item->writer, "]]", 2);
}

static void wled_look_members(ApiCodecObject *const item, const WledLook *const look) {
    api_codec_object_number(item, "bri", look->brightness);
    wled_color(item, look);
    api_codec_object_number(item, "fx", look->effect);
    api_codec_object_number(item, "sx", look->speed);
    api_codec_object_number(item, "ix", WLED_INTENSITY);
}

static void wled_bounds_members(ApiCodecObject *const item, const WledSegment *const segment) {
    api_codec_object_number(item, "start", segment->start);
    api_codec_object_number(item, "stop", segment->stop);
    api_codec_object_number(item, "grp", 1);
    api_codec_object_number(item, "spc", 0);
    api_codec_object_number(item, "of", 0);
}

static void wled_item(const WledSegment *const segment, ApiCodecWriter *const writer) {
    ApiCodecObject item = api_codec_object_begin(writer);
    api_codec_object_number(&item, "id", segment->id);
    if (segment->clear) {
        api_codec_object_number(&item, "stop", 0);
        api_codec_object_end(&item);
        return;
    }
    if (segment->has_bounds) wled_bounds_members(&item, segment);
    if (segment->has_on) api_codec_object_bool(&item, "on", segment->on);
    if (segment->has_look) wled_look_members(&item, &segment->look);
    api_codec_object_end(&item);
}

static bool wled_take(void *const context, const char *const part, const size_t length) {
    WledText *const text = context;
    if (text->length + length + strlen(wled_message_end) > text->limit) return false;
    memcpy(text->out + text->length, part, length);
    text->length += length;
    return true;
}

static bool wled_add(WledText *const text, const WledSegment *const segment) {
    const size_t before = text->length;
    api_codec_writer_init(text->writer, wled_take, text);
    if (text->items) api_codec_write_raw(text->writer, ",", 1);
    wled_item(segment, text->writer);
    if (!api_codec_writer_end(text->writer)) {
        text->length = before;
        return false;
    }
    text->items = true;
    return true;
}

static bool wled_start(WledText *const text, const uint8_t fade) {
    api_codec_writer_init(text->writer, wled_take, text);
    ApiCodecObject message = api_codec_object_begin(text->writer);
    api_codec_object_bool(&message, "on", true);
    api_codec_object_number(&message, "tt", fade);
    api_codec_object_key(&message, "seg");
    api_codec_write_raw(text->writer, "[", 1);
    return api_codec_writer_end(text->writer);
}

size_t wled_message(const uint8_t fade, const WledSegments *const segments, char *const out, const size_t size) {
    if (size == 0) return 0;
    ApiCodecWriter writer;
    WledText text = {
        .out = out,
        .length = 0,
        .limit = size - 1 < WLED_MESSAGE_LIMIT ? size - 1 : WLED_MESSAGE_LIMIT,
        .items = false,
        .writer = &writer,
    };
    if (!wled_start(&text, fade)) return 0;
    WledSegment segment;
    while (segments->next(segments->context, &segment) && wled_add(&text, &segment)) {
        segments->sent(segments->context);
    }
    if (!text.items) return 0;
    memcpy(out + text.length, wled_message_end, sizeof(wled_message_end));
    return text.length + strlen(wled_message_end);
}
