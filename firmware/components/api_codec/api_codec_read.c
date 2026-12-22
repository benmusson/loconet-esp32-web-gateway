/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "api_codec_private.h"
#include "api_codec_reader.h"

#define API_CODEC_KEY_LIMIT 48
#define API_CODEC_VALUE_LIMIT 1024
#define API_CODEC_FIELD_LIMIT 64

typedef struct ApiCodecStream {
    ApiCodecDecoder decoder;
    ApiCodecReader *reader;
    ApiCodecItemHook hook;
    char value[API_CODEC_VALUE_LIMIT];
} ApiCodecStream;

static bool api_codec_read_object(ApiCodecStream *stream, const ApiCodecType *type, void *out);

static cJSON *api_codec_read_json(ApiCodecStream *const stream) {
    const ApiCodecTake take = api_codec_reader_take(stream->reader, stream->value, sizeof(stream->value));
    if (take == API_CODEC_TAKE_LONG) {
        api_codec_reject(&stream->decoder, "is longer than %u bytes", (unsigned)(API_CODEC_VALUE_LIMIT - 1));
        return NULL;
    }
    cJSON *const json = take == API_CODEC_TAKE_OK ? cJSON_Parse(stream->value) : NULL;
    if (!json) api_codec_reject(&stream->decoder, "is not valid JSON");
    return json;
}

static bool api_codec_read_item(
    ApiCodecStream *const stream,
    const ApiCodecField *const field,
    void *const out,
    const size_t index
) {
    cJSON *json = api_codec_read_json(stream);
    if (!json) return false;
    if (stream->hook) json = stream->hook(field, json);
    const bool decoded = api_codec_decode_item(&stream->decoder, field, json, out, index);
    cJSON_Delete(json);
    return decoded;
}

static bool api_codec_read_array(ApiCodecStream *const stream, const ApiCodecField *const field, void *const out) {
    ApiCodecReader *const reader = stream->reader;
    if (!api_codec_reader_expect(reader, '[')) return api_codec_reject(&stream->decoder, "must be an array");
    size_t count = 0;
    if (!api_codec_reader_expect(reader, ']')) {
        do {
            if (count >= field->array->max_items)
                return api_codec_check_count(&stream->decoder, field->array, count + 1);
            if (!api_codec_read_item(stream, field, out, count++)) return false;
        } while (api_codec_reader_expect(reader, ','));
        if (!api_codec_reader_expect(reader, ']')) return api_codec_reject(&stream->decoder, "is not valid JSON");
    }
    if (!api_codec_check_count(&stream->decoder, field->array, count)) return false;
    if (field->array->counted) memcpy((uint8_t *)out + field->array->count_offset, &count, sizeof(count));
    return true;
}

static bool api_codec_read_value(ApiCodecStream *const stream, const ApiCodecField *const field, void *const out) {
    cJSON *const json = api_codec_read_json(stream);
    if (!json) return false;
    const bool decoded = api_codec_decode_present(&stream->decoder, field, json, out);
    cJSON_Delete(json);
    return decoded;
}

static bool api_codec_read_member(ApiCodecStream *const stream, const ApiCodecField *const field, void *const out) {
    if (field->array) return api_codec_read_array(stream, field, out);
    const bool nested = field->kind == API_CODEC_OBJECT && api_codec_reader_peek(stream->reader) == '{';
    if (!nested) return api_codec_read_value(stream, field, out);
    if (field->flags & (API_CODEC_OPTIONAL | API_CODEC_NULLABLE)) *api_codec_has(field, out, 0) = true;
    void *const value = (uint8_t *)out + field->offset;
    if (field->flags & API_CODEC_NULLABLE) api_codec_start_item(field, value, stream->decoder.mode);
    return api_codec_read_object(stream, field->rule.type, value);
}

static const ApiCodecField *api_codec_field_named(
    const ApiCodecType *const type,
    const char *const name,
    size_t *const index
) {
    for (size_t i = 0; i < type->field_count && i < API_CODEC_FIELD_LIMIT; i++) {
        if (strcmp(type->fields[i].name, name) == 0) {
            *index = i;
            return &type->fields[i];
        }
    }
    return NULL;
}

static bool api_codec_read_entry(
    ApiCodecStream *const stream,
    const ApiCodecType *const type,
    void *const out,
    uint64_t *const seen
) {
    char key[API_CODEC_KEY_LIMIT];
    if (!api_codec_reader_key(stream->reader, key, sizeof(key))) {
        return api_codec_reject(&stream->decoder, "is not valid JSON");
    }
    size_t index = 0;
    const ApiCodecField *const field = api_codec_field_named(type, key, &index);
    if (!field || (*seen & (1ull << index))) {
        return api_codec_reader_skip(stream->reader) || api_codec_reject(&stream->decoder, "is not valid JSON");
    }
    *seen |= 1ull << index;
    const size_t path = api_codec_enter(&stream->decoder, field->name);
    const bool decoded = api_codec_read_member(stream, field, out);
    if (decoded) api_codec_leave(&stream->decoder, path);
    return decoded;
}

static bool api_codec_read_missing(
    ApiCodecStream *const stream,
    const ApiCodecType *const type,
    void *const out,
    const uint64_t seen
) {
    for (size_t i = 0; i < type->field_count && i < API_CODEC_FIELD_LIMIT; i++) {
        if (seen & (1ull << i)) continue;
        const size_t path = api_codec_enter(&stream->decoder, type->fields[i].name);
        if (!api_codec_decode_missing(&stream->decoder, &type->fields[i], out)) return false;
        api_codec_leave(&stream->decoder, path);
    }
    return true;
}

static bool api_codec_read_object(ApiCodecStream *const stream, const ApiCodecType *const type, void *const out) {
    ApiCodecReader *const reader = stream->reader;
    if (!api_codec_reader_expect(reader, '{')) return api_codec_reject(&stream->decoder, "must be an object");
    uint64_t seen = 0;
    if (!api_codec_reader_expect(reader, '}')) {
        do {
            if (!api_codec_read_entry(stream, type, out, &seen)) return false;
        } while (api_codec_reader_expect(reader, ','));
        if (!api_codec_reader_expect(reader, '}')) return api_codec_reject(&stream->decoder, "is not valid JSON");
    }
    return api_codec_read_missing(stream, type, out, seen);
}

bool api_codec_read(
    const ApiCodecType *const type,
    ApiCodecReader *const reader,
    void *const out,
    const ApiCodecMode mode,
    ApiError *const error,
    const ApiCodecItemHook hook
) {
    ApiCodecStream *const stream = malloc(sizeof(ApiCodecStream));
    if (!stream) {
        snprintf(error->message, sizeof(error->message), "out of memory");
        return false;
    }
    stream->decoder = (ApiCodecDecoder){.mode = mode, .error = error, .path = "", .length = 0};
    stream->reader = reader;
    stream->hook = hook;
    api_codec_start(type, out, mode);
    const bool read = api_codec_read_object(stream, type, out);
    free(stream);
    return read;
}

bool api_codec_find_number(const char *const text, const char *const name, double *const out) {
    const char *at = text;
    ApiCodecReader reader;
    api_codec_reader_text(&reader, &at);
    if (!api_codec_reader_expect(&reader, '{') || api_codec_reader_expect(&reader, '}')) return false;
    do {
        char key[API_CODEC_KEY_LIMIT];
        char value[API_CODEC_KEY_LIMIT];
        if (!api_codec_reader_key(&reader, key, sizeof(key))) return false;
        if (strcmp(key, name) != 0) {
            if (!api_codec_reader_skip(&reader)) return false;
            continue;
        }
        if (api_codec_reader_take(&reader, value, sizeof(value)) != API_CODEC_TAKE_OK) return false;
        char *end = NULL;
        *out = strtod(value, &end);
        return end != value && *end == '\0';
    } while (api_codec_reader_expect(&reader, ','));
    return false;
}
