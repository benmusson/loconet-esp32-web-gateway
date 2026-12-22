/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "api_codec_private.h"

#define API_CODEC_KEY_SIZE 4

static cJSON *api_codec_encode_enum(const ApiCodecField *const field, const void *const member) {
    const int64_t index = api_codec_read_integer(member, API_CODEC_SIGNED, field->size);
    const ApiCodecEnum *const enumeration = field->rule.enumeration;
    if (index < 0 || (size_t)index >= enumeration->count) return cJSON_CreateNull();
    return cJSON_CreateString(enumeration->names[index]);
}

static cJSON *api_codec_encode_flags(const void *const member) {
    ApiFlags flags;
    memcpy(&flags, member, sizeof(flags));
    cJSON *const object = cJSON_CreateObject();
    for (unsigned key = 0; key < API_CODEC_FLAG_LIMIT; key++) {
        if (!(flags.mask & (1u << key))) continue;
        char name[API_CODEC_KEY_SIZE];
        snprintf(name, sizeof(name), "%u", key);
        cJSON_AddBoolToObject(object, name, (flags.values & (1u << key)) != 0);
    }
    return object;
}

static cJSON *api_codec_encode_json(const void *const member) {
    ApiJson json;
    memcpy(&json, member, sizeof(json));
    return json.encode ? json.encode(json.context) : cJSON_CreateObject();
}

static cJSON *api_codec_encode_text_pointer(const void *const member) {
    const char *text;
    memcpy(&text, member, sizeof(text));
    return text ? cJSON_CreateString(text) : cJSON_CreateNull();
}

static cJSON *api_codec_encode_value(const ApiCodecField *const field, const void *const member) {
    switch (field->kind) {
    case API_CODEC_BOOL:
        return cJSON_CreateBool(*(const bool *)member);
    case API_CODEC_SIGNED:
    case API_CODEC_UNSIGNED:
        return cJSON_CreateNumber((double)api_codec_read_integer(member, field->kind, field->size));
    case API_CODEC_TEXT:
        return cJSON_CreateString(member);
    case API_CODEC_TEXT_POINTER:
        return api_codec_encode_text_pointer(member);
    case API_CODEC_ENUM:
        return api_codec_encode_enum(field, member);
    case API_CODEC_OBJECT:
        return api_codec_encode(field->rule.type, member);
    case API_CODEC_LITERAL:
        return cJSON_CreateString(field->rule.literal);
    case API_CODEC_TRUE:
        return cJSON_CreateTrue();
    case API_CODEC_FLAGS:
        return api_codec_encode_flags(member);
    case API_CODEC_JSON:
        return api_codec_encode_json(member);
    case API_CODEC_CUSTOM:
        return field->rule.encode(member);
    default:
        return cJSON_CreateNull();
    }
}

bool api_codec_has_value(const ApiCodecField *const field, const void *const value, const size_t index) {
    return ((const bool *)((const uint8_t *)value + field->has_offset))[index];
}

cJSON *api_codec_encode_item(const ApiCodecField *const field, const void *const value, const size_t index) {
    if ((field->flags & API_CODEC_NULLABLE) && !api_codec_has_value(field, value, index)) return cJSON_CreateNull();
    return api_codec_encode_value(field, (const uint8_t *)value + field->offset + index * field->size);
}

static cJSON *api_codec_encode_array(const ApiCodecField *const field, const void *const value) {
    const ApiCodecArray *const array = field->array;
    size_t count = array->max_items;
    if (array->counted) memcpy(&count, (const uint8_t *)value + array->count_offset, sizeof(count));
    if (count > array->max_items) count = array->max_items;
    cJSON *const items = cJSON_CreateArray();
    for (size_t i = 0; i < count; i++) cJSON_AddItemToArray(items, api_codec_encode_item(field, value, i));
    return items;
}

static void api_codec_encode_field(const ApiCodecField *const field, const void *const value, cJSON *const object) {
    if (field->array) {
        cJSON_AddItemToObject(object, field->name, api_codec_encode_array(field, value));
        return;
    }
    const bool absent =
        (field->flags & (API_CODEC_OPTIONAL | API_CODEC_NULLABLE)) && !api_codec_has_value(field, value, 0);
    if (absent && (field->flags & API_CODEC_OPTIONAL)) return;
    cJSON *const item = absent ? cJSON_CreateNull() : api_codec_encode_item(field, value, 0);
    cJSON_AddItemToObject(object, field->name, item);
}

cJSON *api_codec_encode(const ApiCodecType *const type, const void *const value) {
    cJSON *const object = cJSON_CreateObject();
    for (size_t i = 0; i < type->field_count; i++) api_codec_encode_field(&type->fields[i], value, object);
    return object;
}

char *api_codec_print(cJSON *const json) {
    char *const text = cJSON_PrintUnformatted(json);
    cJSON_Delete(json);
    return text;
}
