/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_codec_private.h"

#define API_CODEC_FIELD_LIMIT 64

bool *api_codec_has(const ApiCodecField *const field, void *const out, const size_t index) {
    return (bool *)((uint8_t *)out + field->has_offset) + index;
}

static void api_codec_start(const ApiCodecType *const type, void *const out, const ApiCodecMode mode) {
    if (mode == API_CODEC_LENIENT && type->defaults) {
        memcpy(out, type->defaults, type->size);
    } else {
        memset(out, 0, type->size);
    }
}

static void api_codec_start_item(const ApiCodecField *const field, void *const item, const ApiCodecMode mode) {
    if (field->kind == API_CODEC_OBJECT) api_codec_start(field->rule.type, item, mode);
}

static bool api_codec_null_here(ApiCodecDecoder *const decoder, const ApiCodecField *const field) {
    return (field->flags & API_CODEC_NULLABLE) && api_codec_reader_peek(decoder->reader) == 'n';
}

static bool api_codec_read_null(ApiCodecDecoder *const decoder) {
    return api_codec_reader_word(decoder->reader, "null") || api_codec_reject_syntax(decoder);
}

static bool api_codec_read_item(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    void *const out,
    const size_t index
) {
    void *const item = (uint8_t *)out + field->offset + index * field->size;
    const size_t path = api_codec_enter_item(decoder, index);
    const bool is_null = api_codec_null_here(decoder, field);
    if (field->flags & API_CODEC_NULLABLE) *api_codec_has(field, out, index) = !is_null;
    api_codec_start_item(field, item, decoder->mode);
    const bool decoded = is_null ? api_codec_read_null(decoder) : api_codec_read_value(decoder, field, item);
    if (decoded) api_codec_leave(decoder, path);
    return decoded;
}

static bool api_codec_check_count(
    ApiCodecDecoder *const decoder,
    const ApiCodecArray *const array,
    const size_t count
) {
    if (count < array->min_items) {
        if (array->min_items == 1) return api_codec_reject(decoder, "must not be empty");
        return api_codec_reject(decoder, "must have at least %u items", (unsigned)array->min_items);
    }
    if (count > array->max_items) {
        return api_codec_reject(decoder, "must have at most %u items", (unsigned)array->max_items);
    }
    return true;
}

typedef struct ApiCodecArrayRead {
    ApiCodecDecoder *decoder;
    const ApiCodecField *field;
    void *out;
    size_t count;
} ApiCodecArrayRead;

static bool api_codec_read_next_item(void *const context) {
    ApiCodecArrayRead *const read = context;
    if (read->count >= read->field->array->max_items) {
        return api_codec_check_count(read->decoder, read->field->array, read->count + 1);
    }
    return api_codec_read_item(read->decoder, read->field, read->out, read->count++);
}

static bool api_codec_ended(ApiCodecDecoder *const decoder, const ApiCodecEach each) {
    if (each == API_CODEC_EACH_UNCLOSED) return api_codec_reject_syntax(decoder);
    return each == API_CODEC_EACH_CLOSED;
}

static bool api_codec_read_array(ApiCodecDecoder *const decoder, const ApiCodecField *const field, void *const out) {
    ApiCodecReader *const reader = decoder->reader;
    if (!api_codec_reader_expect(reader, '[')) return api_codec_mismatch(decoder, "must be an array");
    ApiCodecArrayRead read = {.decoder = decoder, .field = field, .out = out, .count = 0};
    if (!api_codec_ended(decoder, api_codec_reader_each(reader, ']', api_codec_read_next_item, &read))) return false;
    const size_t count = read.count;
    if (!api_codec_check_count(decoder, field->array, count)) return false;
    if (field->array->counted) memcpy((uint8_t *)out + field->array->count_offset, &count, sizeof(count));
    return true;
}

static bool api_codec_read_member(ApiCodecDecoder *const decoder, const ApiCodecField *const field, void *const out) {
    if (field->array) return api_codec_read_array(decoder, field, out);
    const bool is_null = api_codec_null_here(decoder, field);
    if (field->flags & (API_CODEC_OPTIONAL | API_CODEC_NULLABLE)) *api_codec_has(field, out, 0) = !is_null;
    if (is_null) return api_codec_read_null(decoder);
    void *const value = (uint8_t *)out + field->offset;
    if (field->flags & API_CODEC_NULLABLE) api_codec_start_item(field, value, decoder->mode);
    return api_codec_read_value(decoder, field, value);
}

static bool api_codec_read_missing(ApiCodecDecoder *const decoder, const ApiCodecField *const field, void *const out) {
    if (field->flags & API_CODEC_OPTIONAL) {
        *api_codec_has(field, out, 0) = false;
        return true;
    }
    if (decoder->mode == API_CODEC_LENIENT && (field->flags & API_CODEC_DEFAULTED)) return true;
    return api_codec_reject(decoder, "is required");
}

static bool api_codec_read_field(
    ApiCodecDecoder *const decoder,
    const ApiCodecType *const type,
    const size_t index,
    void *const out,
    uint64_t *const seen
) {
    if (index >= type->field_count || index >= API_CODEC_FIELD_LIMIT || (*seen & (1ull << index))) {
        return api_codec_reader_skip(decoder->reader) || api_codec_reject_syntax(decoder);
    }
    *seen |= 1ull << index;
    const size_t path = api_codec_enter(decoder, type->fields[index].name);
    const bool decoded = api_codec_read_member(decoder, &type->fields[index], out);
    if (decoded) api_codec_leave(decoder, path);
    return decoded;
}

static bool api_codec_read_rest(
    ApiCodecDecoder *const decoder,
    const ApiCodecType *const type,
    void *const out,
    const uint64_t seen
) {
    for (size_t i = 0; i < type->field_count && i < API_CODEC_FIELD_LIMIT; i++) {
        if (seen & (1ull << i)) continue;
        const size_t path = api_codec_enter(decoder, type->fields[i].name);
        if (!api_codec_read_missing(decoder, &type->fields[i], out)) return false;
        api_codec_leave(decoder, path);
    }
    return true;
}

typedef struct ApiCodecObjectRead {
    ApiCodecDecoder *decoder;
    const ApiCodecType *type;
    const ApiCodecOrder *order;
    void *out;
    uint64_t seen;
    size_t at;
} ApiCodecObjectRead;

static bool api_codec_read_entry(void *const context) {
    ApiCodecObjectRead *const object = context;
    char key[API_CODEC_NAME_SIZE];
    const ApiCodecString read = api_codec_reader_key(object->decoder->reader, key, sizeof(key));
    if (read == API_CODEC_STRING_BROKEN) return api_codec_reject_syntax(object->decoder);
    const size_t index =
        read == API_CODEC_STRING_OK ? api_codec_field_index(object->type, key) : object->type->field_count;
    return api_codec_read_field(object->decoder, object->type, index, object->out, &object->seen);
}

static bool api_codec_read_packed_value(void *const context) {
    ApiCodecObjectRead *const object = context;
    const bool kept = object->at < object->order->count && api_codec_reader_peek(object->decoder->reader) != 'n';
    const size_t index =
        kept ? api_codec_field_index(object->type, object->order->names[object->at]) : object->type->field_count;
    object->at++;
    return api_codec_read_field(object->decoder, object->type, index, object->out, &object->seen);
}

static bool api_codec_read_members_of(
    ApiCodecDecoder *const decoder,
    const ApiCodecType *const type,
    const ApiCodecOrder *const order,
    void *const out
) {
    ApiCodecObjectRead object = {.decoder = decoder, .type = type, .order = order, .out = out, .seen = 0, .at = 0};
    const ApiCodecEach each = order ? api_codec_reader_each(decoder->reader, ']', api_codec_read_packed_value, &object)
                                    : api_codec_reader_each(decoder->reader, '}', api_codec_read_entry, &object);
    return api_codec_ended(decoder, each) && api_codec_read_rest(decoder, type, out, object.seen);
}

bool api_codec_read_object(ApiCodecDecoder *const decoder, const ApiCodecType *const type, void *const out) {
    ApiCodecReader *const reader = decoder->reader;
    const ApiCodecOrder *const order = decoder->pack ? decoder->pack(type) : NULL;
    if (order && api_codec_reader_expect(reader, '[')) return api_codec_read_members_of(decoder, type, order, out);
    if (!api_codec_reader_expect(reader, '{')) return api_codec_mismatch(decoder, "must be an object");
    return api_codec_read_members_of(decoder, type, NULL, out);
}

bool api_codec_read(
    const ApiCodecType *const type,
    ApiCodecReader *const reader,
    void *const out,
    const ApiCodecMode mode,
    ApiError *const error,
    const ApiCodecPack pack
) {
    ApiCodecDecoder decoder = {.mode = mode, .error = error, .reader = reader, .pack = pack, .path = "", .length = 0};
    api_codec_start(type, out, mode);
    return api_codec_read_object(&decoder, type, out);
}

bool api_codec_read_text(
    const ApiCodecType *const type,
    const char *const text,
    void *const out,
    const ApiCodecMode mode,
    ApiError *const error
) {
    const char *at = text;
    ApiCodecReader reader;
    api_codec_reader_text(&reader, &at);
    return api_codec_read(type, &reader, out, mode, error, NULL);
}
