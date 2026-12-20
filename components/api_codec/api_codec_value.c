/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "api_codec_private.h"

#define API_CODEC_NAMES_SIZE 96
#define API_CODEC_FLAG_LIMIT 32

static bool api_codec_decode_bool(ApiCodecDecoder *const decoder, const cJSON *const json, void *const member) {
    if (!cJSON_IsBool(json)) return api_codec_reject(decoder, "must be true or false");
    *(bool *)member = cJSON_IsTrue(json);
    return true;
}

static bool api_codec_decode_integer(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    const cJSON *const json,
    void *const member
) {
    if (!cJSON_IsNumber(json) || !api_codec_is_whole(json->valuedouble)) {
        return api_codec_reject(decoder, "must be an integer");
    }
    const ApiCodecRange limits = api_codec_integer_limits(field->kind, field->size);
    const ApiCodecRange range = field->rule.range ? *field->rule.range : limits;
    const int64_t value = (int64_t)json->valuedouble;
    if (value < range.minimum) return api_codec_reject(decoder, "must be at least %lld", (long long)range.minimum);
    if (value > range.maximum) return api_codec_reject(decoder, "must be at most %lld", (long long)range.maximum);
    api_codec_write_integer(member, field->size, value);
    return true;
}

static bool api_codec_decode_text(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    const cJSON *const json,
    void *const member
) {
    if (!cJSON_IsString(json)) return api_codec_reject(decoder, "must be a string");
    const ApiCodecText *const text = field->rule.text;
    const size_t length = strlen(json->valuestring);
    if (length >= field->size) {
        return api_codec_reject(decoder, "must be at most %u characters", (unsigned)(field->size - 1));
    }
    if (text->pattern && !text->pattern->matches(json->valuestring)) {
        return api_codec_reject(decoder, "must be %s", text->pattern->description);
    }
    if (length < text->min_length) {
        if (text->min_length == 1) return api_codec_reject(decoder, "must not be empty");
        return api_codec_reject(decoder, "must be at least %u characters", (unsigned)text->min_length);
    }
    memcpy(member, json->valuestring, length + 1);
    return true;
}

static void api_codec_list_names(const ApiCodecEnum *const enumeration, char *const out, const size_t size) {
    size_t length = 0;
    out[0] = '\0';
    for (size_t i = 0; i < enumeration->count && length < size; i++) {
        const char *const separator = i == 0 ? "" : i + 1 == enumeration->count ? " or " : ", ";
        const int written = snprintf(&out[length], size - length, "%s%s", separator, enumeration->names[i]);
        if (written > 0) length += (size_t)written;
    }
}

static bool api_codec_decode_enum(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    const cJSON *const json,
    void *const member
) {
    const ApiCodecEnum *const enumeration = field->rule.enumeration;
    for (size_t i = 0; cJSON_IsString(json) && i < enumeration->count; i++) {
        if (strcmp(json->valuestring, enumeration->names[i]) == 0) {
            api_codec_write_integer(member, field->size, (int64_t)i);
            return true;
        }
    }
    char names[API_CODEC_NAMES_SIZE];
    api_codec_list_names(enumeration, names, sizeof(names));
    return api_codec_reject(decoder, "must be %s", names);
}

static bool api_codec_decode_literal(
    ApiCodecDecoder *const decoder,
    const char *const literal,
    const cJSON *const json
) {
    if (cJSON_IsString(json) && strcmp(json->valuestring, literal) == 0) return true;
    return api_codec_reject(decoder, "must be \"%s\"", literal);
}

static bool api_codec_flag_key(const char *const key, const ApiCodecRange *const range, int64_t *const out) {
    const size_t length = strlen(key);
    if (length == 0 || length > 2 || (key[0] == '0' && length > 1)) return false;
    int64_t value = 0;
    for (size_t i = 0; i < length; i++) {
        if (key[i] < '0' || key[i] > '9') return false;
        value = value * 10 + (key[i] - '0');
    }
    *out = value;
    return value >= range->minimum && value <= range->maximum && value < API_CODEC_FLAG_LIMIT;
}

static bool api_codec_decode_flags(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    const cJSON *const json,
    void *const member
) {
    if (!cJSON_IsObject(json)) return api_codec_reject(decoder, "must be an object");
    const ApiCodecRange *const range = field->rule.range;
    ApiFlags flags = {.mask = 0, .values = 0};
    const cJSON *entry;
    cJSON_ArrayForEach(entry, json) {
        int64_t key;
        if (!api_codec_flag_key(entry->string, range, &key)) {
            return api_codec_reject(
                decoder,
                "\"%s\" is not a number from %lld to %lld",
                entry->string,
                (long long)range->minimum,
                (long long)range->maximum
            );
        }
        const size_t path = api_codec_enter(decoder, entry->string);
        if (!cJSON_IsBool(entry)) return api_codec_reject(decoder, "must be true or false");
        api_codec_leave(decoder, path);
        flags.mask |= 1u << key;
        if (cJSON_IsTrue(entry)) flags.values |= 1u << key;
    }
    memcpy(member, &flags, sizeof(flags));
    return true;
}

bool api_codec_decode_value(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    const cJSON *const json,
    void *const member
) {
    switch (field->kind) {
    case API_CODEC_BOOL:
        return api_codec_decode_bool(decoder, json, member);
    case API_CODEC_SIGNED:
    case API_CODEC_UNSIGNED:
        return api_codec_decode_integer(decoder, field, json, member);
    case API_CODEC_TEXT:
        return api_codec_decode_text(decoder, field, json, member);
    case API_CODEC_ENUM:
        return api_codec_decode_enum(decoder, field, json, member);
    case API_CODEC_OBJECT:
        return api_codec_decode_object(decoder, field->rule.type, json, member);
    case API_CODEC_LITERAL:
        return api_codec_decode_literal(decoder, field->rule.literal, json);
    case API_CODEC_TRUE:
        return cJSON_IsTrue(json) || api_codec_reject(decoder, "must be true");
    case API_CODEC_FLAGS:
        return api_codec_decode_flags(decoder, field, json, member);
    default:
        return api_codec_reject(decoder, "can't be decoded");
    }
}
