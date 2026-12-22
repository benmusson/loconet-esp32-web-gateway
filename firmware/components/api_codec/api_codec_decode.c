/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_codec_private.h"

bool *api_codec_has(const ApiCodecField *const field, void *const out, const size_t index) {
    return (bool *)((uint8_t *)out + field->has_offset) + index;
}

void api_codec_start_item(const ApiCodecField *const field, void *const item, const ApiCodecMode mode) {
    const bool from_defaults = mode == API_CODEC_LENIENT && field->kind == API_CODEC_OBJECT;
    if (from_defaults && field->rule.type->defaults) {
        memcpy(item, field->rule.type->defaults, field->size);
    } else if (field->kind == API_CODEC_OBJECT) {
        memset(item, 0, field->size);
    }
}

bool api_codec_decode_item(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    const cJSON *const json,
    void *const out,
    const size_t index
) {
    void *const item = (uint8_t *)out + field->offset + index * field->size;
    const size_t path = api_codec_enter_item(decoder, index);
    const bool is_null = (field->flags & API_CODEC_NULLABLE) && cJSON_IsNull(json);
    if (field->flags & API_CODEC_NULLABLE) *api_codec_has(field, out, index) = !is_null;
    api_codec_start_item(field, item, decoder->mode);
    const bool decoded = is_null || api_codec_decode_value(decoder, field, json, item);
    if (decoded) api_codec_leave(decoder, path);
    return decoded;
}

bool api_codec_check_count(ApiCodecDecoder *const decoder, const ApiCodecArray *const array, const size_t count) {
    if (count < array->min_items) {
        if (array->min_items == 1) return api_codec_reject(decoder, "must not be empty");
        return api_codec_reject(decoder, "must have at least %u items", (unsigned)array->min_items);
    }
    if (count > array->max_items) {
        return api_codec_reject(decoder, "must have at most %u items", (unsigned)array->max_items);
    }
    return true;
}

static bool api_codec_decode_array(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    const cJSON *const json,
    void *const out
) {
    const ApiCodecArray *const array = field->array;
    if (!cJSON_IsArray(json)) return api_codec_reject(decoder, "must be an array");
    const size_t count = (size_t)cJSON_GetArraySize(json);
    if (!api_codec_check_count(decoder, array, count)) return false;
    size_t index = 0;
    const cJSON *item;
    cJSON_ArrayForEach(item, json) {
        if (!api_codec_decode_item(decoder, field, item, out, index++)) return false;
    }
    if (array->counted) memcpy((uint8_t *)out + array->count_offset, &count, sizeof(count));
    return true;
}

bool api_codec_decode_present(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    const cJSON *const json,
    void *const out
) {
    if (field->array) return api_codec_decode_array(decoder, field, json, out);
    const bool is_null = (field->flags & API_CODEC_NULLABLE) && cJSON_IsNull(json);
    if (field->flags & (API_CODEC_OPTIONAL | API_CODEC_NULLABLE)) *api_codec_has(field, out, 0) = !is_null;
    if (is_null) return true;
    void *const value = (uint8_t *)out + field->offset;
    if (field->flags & API_CODEC_NULLABLE) api_codec_start_item(field, value, decoder->mode);
    return api_codec_decode_value(decoder, field, json, value);
}

bool api_codec_decode_missing(ApiCodecDecoder *const decoder, const ApiCodecField *const field, void *const out) {
    if (field->flags & API_CODEC_OPTIONAL) {
        *api_codec_has(field, out, 0) = false;
        return true;
    }
    if (decoder->mode == API_CODEC_LENIENT && (field->flags & API_CODEC_DEFAULTED)) return true;
    return api_codec_reject(decoder, "is required");
}

static bool api_codec_decode_field(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    const cJSON *const object,
    void *const out
) {
    const cJSON *const json = cJSON_GetObjectItemCaseSensitive(object, field->name);
    const size_t path = api_codec_enter(decoder, field->name);
    const bool decoded =
        json ? api_codec_decode_present(decoder, field, json, out) : api_codec_decode_missing(decoder, field, out);
    if (decoded) api_codec_leave(decoder, path);
    return decoded;
}

bool api_codec_decode_object(
    ApiCodecDecoder *const decoder,
    const ApiCodecType *const type,
    const cJSON *const json,
    void *const out
) {
    if (!cJSON_IsObject(json)) return api_codec_reject(decoder, "must be an object");
    for (size_t i = 0; i < type->field_count; i++) {
        if (!api_codec_decode_field(decoder, &type->fields[i], json, out)) return false;
    }
    return true;
}

void api_codec_start(const ApiCodecType *const type, void *const out, const ApiCodecMode mode) {
    if (mode == API_CODEC_LENIENT && type->defaults) {
        memcpy(out, type->defaults, type->size);
    } else {
        memset(out, 0, type->size);
    }
}

bool api_codec_decode(
    const ApiCodecType *const type,
    const cJSON *const json,
    void *const out,
    const ApiCodecMode mode,
    ApiError *const error
) {
    ApiCodecDecoder decoder = {.mode = mode, .error = error, .path = "", .length = 0};
    api_codec_start(type, out, mode);
    return api_codec_decode_object(&decoder, type, json, out);
}
