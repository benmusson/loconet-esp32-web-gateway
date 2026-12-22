/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "api_codec_private.h"
#include "api_codec_stream.h"

void api_codec_writer_init(ApiCodecWriter *const writer, const ApiCodecFlush flush, void *const context) {
    writer->flush = flush;
    writer->context = context;
    writer->length = 0;
    writer->total = 0;
    writer->failed = false;
}

static void api_codec_writer_flush(ApiCodecWriter *const writer) {
    if (writer->length == 0) return;
    if (writer->flush && !writer->failed && !writer->flush(writer->context, writer->chunk, writer->length)) {
        writer->failed = true;
    }
    writer->length = 0;
}

void api_codec_write_raw(ApiCodecWriter *const writer, const char *const text, const size_t length) {
    writer->total += length;
    for (size_t at = 0; at < length;) {
        if (writer->length == sizeof(writer->chunk)) api_codec_writer_flush(writer);
        const size_t room = sizeof(writer->chunk) - writer->length;
        const size_t part = length - at < room ? length - at : room;
        memcpy(&writer->chunk[writer->length], &text[at], part);
        writer->length += part;
        at += part;
    }
}

void api_codec_write_text(ApiCodecWriter *const writer, const char *const text) {
    api_codec_write_raw(writer, text, strlen(text));
}

bool api_codec_writer_end(ApiCodecWriter *const writer) {
    api_codec_writer_flush(writer);
    return !writer->failed;
}

static void api_codec_write_json(ApiCodecWriter *const writer, cJSON *const json) {
    char *const text = json ? cJSON_PrintUnformatted(json) : NULL;
    cJSON_Delete(json);
    if (!text) {
        writer->failed = true;
        return;
    }
    api_codec_write_text(writer, text);
    cJSON_free(text);
}

static void api_codec_write_key(ApiCodecWriter *const writer, const char *const name, const bool first) {
    if (!first) api_codec_write_raw(writer, ",", 1);
    api_codec_write_raw(writer, "\"", 1);
    api_codec_write_text(writer, name);
    api_codec_write_raw(writer, "\":", 2);
}

static void api_codec_write_array(
    ApiCodecWriter *const writer,
    const ApiCodecField *const field,
    const void *const value,
    const ApiCodecItemHook hook
) {
    const ApiCodecArray *const array = field->array;
    size_t count = array->max_items;
    if (array->counted) memcpy(&count, (const uint8_t *)value + array->count_offset, sizeof(count));
    if (count > array->max_items) count = array->max_items;
    api_codec_write_raw(writer, "[", 1);
    for (size_t i = 0; i < count && !writer->failed; i++) {
        if (i > 0) api_codec_write_raw(writer, ",", 1);
        cJSON *const item = api_codec_encode_item(field, value, i);
        api_codec_write_json(writer, hook && item ? hook(field, item) : item);
    }
    api_codec_write_raw(writer, "]", 1);
}

static void api_codec_write_object(
    ApiCodecWriter *writer,
    const ApiCodecType *type,
    const void *value,
    ApiCodecItemHook hook
);

static void api_codec_write_field(
    ApiCodecWriter *const writer,
    const ApiCodecField *const field,
    const void *const value,
    const ApiCodecItemHook hook
) {
    if (field->array) {
        api_codec_write_array(writer, field, value, hook);
        return;
    }
    const bool absent =
        (field->flags & (API_CODEC_OPTIONAL | API_CODEC_NULLABLE)) && !api_codec_has_value(field, value, 0);
    if (absent) {
        api_codec_write_raw(writer, "null", 4);
    } else if (field->kind == API_CODEC_OBJECT) {
        api_codec_write_object(writer, field->rule.type, (const uint8_t *)value + field->offset, hook);
    } else {
        api_codec_write_json(writer, api_codec_encode_item(field, value, 0));
    }
}

bool api_codec_write_members(
    const ApiCodecType *const type,
    const void *const value,
    ApiCodecWriter *const writer,
    const ApiCodecItemHook hook
) {
    bool first = true;
    for (size_t i = 0; i < type->field_count && !writer->failed; i++) {
        const ApiCodecField *const field = &type->fields[i];
        const bool omitted =
            (field->flags & API_CODEC_OPTIONAL) && !field->array && !api_codec_has_value(field, value, 0);
        if (omitted) continue;
        api_codec_write_key(writer, field->name, first);
        first = false;
        api_codec_write_field(writer, field, value, hook);
    }
    return !writer->failed;
}

static void api_codec_write_object(
    ApiCodecWriter *const writer,
    const ApiCodecType *const type,
    const void *const value,
    const ApiCodecItemHook hook
) {
    api_codec_write_raw(writer, "{", 1);
    api_codec_write_members(type, value, writer, hook);
    api_codec_write_raw(writer, "}", 1);
}

bool api_codec_write(
    const ApiCodecType *const type,
    const void *const value,
    ApiCodecWriter *const writer,
    const ApiCodecItemHook hook
) {
    api_codec_write_object(writer, type, value, hook);
    return !writer->failed;
}
