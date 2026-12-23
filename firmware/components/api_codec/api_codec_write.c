/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "api_codec_private.h"

#define API_CODEC_KEY_SIZE 4

static void api_codec_write_object(
    ApiCodecWriter *writer,
    const ApiCodecType *type,
    const void *value,
    ApiCodecPack pack
);

bool api_codec_has_value(const ApiCodecField *const field, const void *const value, const size_t index) {
    return ((const bool *)((const uint8_t *)value + field->has_offset))[index];
}

static void api_codec_write_enum(
    ApiCodecWriter *const writer,
    const ApiCodecField *const field,
    const void *const member
) {
    const int64_t index = api_codec_read_integer(member, API_CODEC_SIGNED, field->size);
    const ApiCodecEnum *const enumeration = field->rule.enumeration;
    if (index < 0 || (size_t)index >= enumeration->count) {
        api_codec_write_text(writer, "null");
    } else {
        api_codec_write_string(writer, enumeration->names[index]);
    }
}

static void api_codec_write_flags(ApiCodecWriter *const writer, const void *const member) {
    ApiFlags flags;
    memcpy(&flags, member, sizeof(flags));
    ApiCodecObject object = api_codec_object_begin(writer);
    for (unsigned key = 0; key < API_CODEC_FLAG_LIMIT; key++) {
        if (!(flags.mask & (1u << key))) continue;
        char name[API_CODEC_KEY_SIZE];
        snprintf(name, sizeof(name), "%u", key);
        api_codec_object_key(&object, name);
        api_codec_write_bool(writer, (flags.values & (1u << key)) != 0);
    }
    api_codec_object_end(&object);
}

static void api_codec_write_json(ApiCodecWriter *const writer, const void *const member) {
    ApiJson json;
    memcpy(&json, member, sizeof(json));
    if (json.write) {
        json.write(json.context, writer);
    } else {
        api_codec_write_text(writer, "{}");
    }
}

static void api_codec_write_text_pointer(ApiCodecWriter *const writer, const void *const member) {
    const char *text;
    memcpy(&text, member, sizeof(text));
    if (text) {
        api_codec_write_string(writer, text);
    } else {
        api_codec_write_text(writer, "null");
    }
}

void api_codec_write_value(
    ApiCodecWriter *const writer,
    const ApiCodecField *const field,
    const void *const member,
    const ApiCodecPack pack
) {
    switch (field->kind) {
    case API_CODEC_BOOL:
        api_codec_write_bool(writer, *(const bool *)member);
        break;
    case API_CODEC_SIGNED:
    case API_CODEC_UNSIGNED:
        api_codec_write_number(writer, api_codec_read_integer(member, field->kind, field->size));
        break;
    case API_CODEC_TEXT:
        api_codec_write_string(writer, member);
        break;
    case API_CODEC_TEXT_POINTER:
        api_codec_write_text_pointer(writer, member);
        break;
    case API_CODEC_ENUM:
        api_codec_write_enum(writer, field, member);
        break;
    case API_CODEC_OBJECT:
        api_codec_write_object(writer, field->rule.type, member, pack);
        break;
    case API_CODEC_LITERAL:
        api_codec_write_string(writer, field->rule.literal);
        break;
    case API_CODEC_TRUE:
        api_codec_write_text(writer, "true");
        break;
    case API_CODEC_FLAGS:
        api_codec_write_flags(writer, member);
        break;
    case API_CODEC_JSON:
        api_codec_write_json(writer, member);
        break;
    case API_CODEC_CUSTOM:
        field->rule.write(member, writer);
        break;
    default:
        api_codec_write_text(writer, "null");
        break;
    }
}

static void api_codec_write_item(
    ApiCodecWriter *const writer,
    const ApiCodecField *const field,
    const void *const value,
    const size_t index,
    const ApiCodecPack pack
) {
    if ((field->flags & API_CODEC_NULLABLE) && !api_codec_has_value(field, value, index)) {
        api_codec_write_text(writer, "null");
        return;
    }
    api_codec_write_value(writer, field, (const uint8_t *)value + field->offset + index * field->size, pack);
}

static void api_codec_write_array(
    ApiCodecWriter *const writer,
    const ApiCodecField *const field,
    const void *const value,
    const ApiCodecPack pack
) {
    const ApiCodecArray *const array = field->array;
    size_t count = array->max_items;
    if (array->counted) memcpy(&count, (const uint8_t *)value + array->count_offset, sizeof(count));
    if (count > array->max_items) count = array->max_items;
    api_codec_write_raw(writer, "[", 1);
    for (size_t i = 0; i < count && !writer->failed; i++) {
        if (i > 0) api_codec_write_raw(writer, ",", 1);
        api_codec_write_item(writer, field, value, i, pack);
    }
    api_codec_write_raw(writer, "]", 1);
}

static bool api_codec_absent(const ApiCodecField *const field, const void *const value) {
    return !field->array
        && (field->flags & (API_CODEC_OPTIONAL | API_CODEC_NULLABLE))
        && !api_codec_has_value(field, value, 0);
}

static void api_codec_write_field(
    ApiCodecWriter *const writer,
    const ApiCodecField *const field,
    const void *const value,
    const ApiCodecPack pack
) {
    if (field->array) {
        api_codec_write_array(writer, field, value, pack);
    } else if (api_codec_absent(field, value)) {
        api_codec_write_text(writer, "null");
    } else {
        api_codec_write_item(writer, field, value, 0, pack);
    }
}

bool api_codec_write_members(
    const ApiCodecType *const type,
    const void *const value,
    ApiCodecWriter *const writer,
    const ApiCodecPack pack
) {
    bool first = true;
    for (size_t i = 0; i < type->field_count && !writer->failed; i++) {
        const ApiCodecField *const field = &type->fields[i];
        if ((field->flags & API_CODEC_OPTIONAL) && api_codec_absent(field, value)) continue;
        if (!first) api_codec_write_raw(writer, ",", 1);
        first = false;
        api_codec_write_string(writer, field->name);
        api_codec_write_raw(writer, ":", 1);
        api_codec_write_field(writer, field, value, pack);
    }
    return !writer->failed;
}

static const ApiCodecField *api_codec_field_named(const ApiCodecType *const type, const char *const name) {
    for (size_t i = 0; i < type->field_count; i++) {
        if (strcmp(type->fields[i].name, name) == 0) return &type->fields[i];
    }
    return NULL;
}

static void api_codec_write_packed(
    ApiCodecWriter *const writer,
    const ApiCodecType *const type,
    const ApiCodecOrder *const order,
    const void *const value,
    const ApiCodecPack pack
) {
    api_codec_write_raw(writer, "[", 1);
    for (size_t i = 0; i < order->count; i++) {
        if (i > 0) api_codec_write_raw(writer, ",", 1);
        const ApiCodecField *const field = api_codec_field_named(type, order->names[i]);
        if (field) {
            api_codec_write_field(writer, field, value, pack);
        } else {
            api_codec_write_text(writer, "null");
        }
    }
    api_codec_write_raw(writer, "]", 1);
}

static void api_codec_write_object(
    ApiCodecWriter *const writer,
    const ApiCodecType *const type,
    const void *const value,
    const ApiCodecPack pack
) {
    const ApiCodecOrder *const order = pack ? pack(type) : NULL;
    if (order) {
        api_codec_write_packed(writer, type, order, value, pack);
        return;
    }
    api_codec_write_raw(writer, "{", 1);
    api_codec_write_members(type, value, writer, pack);
    api_codec_write_raw(writer, "}", 1);
}

bool api_codec_write(
    const ApiCodecType *const type,
    const void *const value,
    ApiCodecWriter *const writer,
    const ApiCodecPack pack
) {
    api_codec_write_object(writer, type, value, pack);
    return !writer->failed;
}
