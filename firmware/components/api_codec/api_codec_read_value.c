/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "api_codec_private.h"

#define API_CODEC_NAMES_SIZE 96

static bool api_codec_read_bool(ApiCodecDecoder *const decoder, void *const member) {
    ApiCodecReader *const reader = decoder->reader;
    const int each = api_codec_reader_peek(reader);
    if (each == 't' || each == 'f') {
        const bool value = each == 't';
        if (!api_codec_reader_word(reader, value ? "true" : "false")) return api_codec_reject_syntax(decoder);
        *(bool *)member = value;
        return true;
    }
    return api_codec_mismatch(decoder, "must be true or false");
}

static bool api_codec_read_whole(ApiCodecDecoder *const decoder, double *const value) {
    const int each = api_codec_reader_peek(decoder->reader);
    if (each != '-' && (each < '0' || each > '9')) return api_codec_mismatch(decoder, "must be an integer");
    if (!api_codec_reader_number(decoder->reader, value)) return api_codec_reject_syntax(decoder);
    return api_codec_is_whole(*value) || api_codec_reject(decoder, "must be an integer");
}

static bool api_codec_read_number_field(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    void *const member
) {
    double number;
    if (!api_codec_read_whole(decoder, &number)) return false;
    const ApiCodecRange limits = api_codec_integer_limits(field->kind, field->size);
    const ApiCodecRange range = field->rule.range ? *field->rule.range : limits;
    const int64_t value = (int64_t)number;
    if (value < range.minimum) return api_codec_reject(decoder, "must be at least %lld", (long long)range.minimum);
    if (value > range.maximum) return api_codec_reject(decoder, "must be at most %lld", (long long)range.maximum);
    api_codec_write_integer(member, field->size, value);
    return true;
}

static bool api_codec_read_text_field(
    ApiCodecDecoder *const decoder,
    const ApiCodecField *const field,
    void *const member
) {
    if (api_codec_reader_peek(decoder->reader) != '"') return api_codec_mismatch(decoder, "must be a string");
    size_t length = 0;
    const ApiCodecString read = api_codec_reader_string(decoder->reader, member, field->size, &length);
    if (read == API_CODEC_STRING_BROKEN) return api_codec_reject_syntax(decoder);
    if (read == API_CODEC_STRING_LONG) {
        return api_codec_reject(decoder, "must be at most %u characters", (unsigned)(field->size - 1));
    }
    const ApiCodecText *const text = field->rule.text;
    if (text->pattern && !text->pattern->matches(member)) {
        return api_codec_reject(decoder, "must be %s", text->pattern->description);
    }
    if (strlen(member) < text->min_length) {
        if (text->min_length == 1) return api_codec_reject(decoder, "must not be empty");
        return api_codec_reject(decoder, "must be at least %u characters", (unsigned)text->min_length);
    }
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

static bool api_codec_read_name(ApiCodecDecoder *const decoder, char *const name, const char *const problem) {
    if (api_codec_reader_peek(decoder->reader) != '"') return api_codec_mismatch(decoder, problem);
    const ApiCodecString read = api_codec_reader_string(decoder->reader, name, API_CODEC_NAME_SIZE, NULL);
    if (read == API_CODEC_STRING_BROKEN) return api_codec_reject_syntax(decoder);
    if (read == API_CODEC_STRING_LONG) name[0] = '\0';
    return true;
}

static bool api_codec_read_enum(ApiCodecDecoder *const decoder, const ApiCodecField *const field, void *const member) {
    const ApiCodecEnum *const enumeration = field->rule.enumeration;
    char names[API_CODEC_NAMES_SIZE];
    api_codec_list_names(enumeration, names, sizeof(names));
    char problem[API_CODEC_NAMES_SIZE + 8];
    snprintf(problem, sizeof(problem), "must be %s", names);
    char name[API_CODEC_NAME_SIZE];
    if (!api_codec_read_name(decoder, name, problem)) return false;
    for (size_t i = 0; i < enumeration->count; i++) {
        if (strcmp(name, enumeration->names[i]) == 0) {
            api_codec_write_integer(member, field->size, (int64_t)i);
            return true;
        }
    }
    return api_codec_reject(decoder, "%s", problem);
}

static bool api_codec_read_literal(ApiCodecDecoder *const decoder, const char *const literal) {
    char problem[API_CODEC_NAME_SIZE + 16];
    snprintf(problem, sizeof(problem), "must be \"%s\"", literal);
    char name[API_CODEC_NAME_SIZE];
    if (!api_codec_read_name(decoder, name, problem)) return false;
    return strcmp(name, literal) == 0 || api_codec_reject(decoder, "%s", problem);
}

static bool api_codec_read_true(ApiCodecDecoder *const decoder) {
    if (api_codec_reader_peek(decoder->reader) == 't') {
        return api_codec_reader_word(decoder->reader, "true") || api_codec_reject_syntax(decoder);
    }
    return api_codec_mismatch(decoder, "must be true");
}

static bool api_codec_flag_key(const char *const key, const ApiCodecRange *const range, int64_t *const out) {
    const size_t length = strlen(key);
    if (length > 2 || (key[0] == '0' && length > 1) || !api_codec_read_digits(key, length, out)) return false;
    return *out >= range->minimum && *out <= range->maximum && *out < API_CODEC_FLAG_LIMIT;
}

static bool api_codec_read_flag(
    ApiCodecDecoder *const decoder,
    const ApiCodecRange *const range,
    ApiFlags *const flags
) {
    char key[API_CODEC_NAME_SIZE];
    const ApiCodecString read = api_codec_reader_key(decoder->reader, key, sizeof(key));
    if (read == API_CODEC_STRING_BROKEN) return api_codec_reject_syntax(decoder);
    int64_t bit;
    if (read != API_CODEC_STRING_OK || !api_codec_flag_key(key, range, &bit)) {
        return api_codec_reject(
            decoder,
            "\"%s\" is not a number from %lld to %lld",
            key,
            (long long)range->minimum,
            (long long)range->maximum
        );
    }
    const size_t path = api_codec_enter(decoder, key);
    bool on = false;
    if (!api_codec_read_bool(decoder, &on)) return false;
    api_codec_leave(decoder, path);
    flags->mask |= 1u << bit;
    if (on) flags->values |= 1u << bit;
    return true;
}

typedef struct ApiCodecFlagsRead {
    ApiCodecDecoder *decoder;
    const ApiCodecRange *range;
    ApiFlags flags;
} ApiCodecFlagsRead;

static bool api_codec_read_next_flag(void *const context) {
    ApiCodecFlagsRead *const read = context;
    return api_codec_read_flag(read->decoder, read->range, &read->flags);
}

static bool api_codec_read_flags(ApiCodecDecoder *const decoder, const ApiCodecField *const field, void *const member) {
    ApiCodecReader *const reader = decoder->reader;
    if (!api_codec_reader_expect(reader, '{')) return api_codec_mismatch(decoder, "must be an object");
    ApiCodecFlagsRead read = {.decoder = decoder, .range = field->rule.range, .flags = {.mask = 0, .values = 0}};
    const ApiCodecEach each = api_codec_reader_each(reader, '}', api_codec_read_next_flag, &read);
    if (each == API_CODEC_EACH_UNCLOSED) return api_codec_reject_syntax(decoder);
    if (each == API_CODEC_EACH_STOPPED) return false;
    memcpy(member, &read.flags, sizeof(read.flags));
    return true;
}

bool api_codec_read_value(ApiCodecDecoder *const decoder, const ApiCodecField *const field, void *const member) {
    switch (field->kind) {
    case API_CODEC_BOOL:
        return api_codec_read_bool(decoder, member);
    case API_CODEC_SIGNED:
    case API_CODEC_UNSIGNED:
        return api_codec_read_number_field(decoder, field, member);
    case API_CODEC_TEXT:
        return api_codec_read_text_field(decoder, field, member);
    case API_CODEC_ENUM:
        return api_codec_read_enum(decoder, field, member);
    case API_CODEC_OBJECT:
        return api_codec_read_object(decoder, field->rule.type, member);
    case API_CODEC_LITERAL:
        return api_codec_read_literal(decoder, field->rule.literal);
    case API_CODEC_TRUE:
        return api_codec_read_true(decoder);
    case API_CODEC_FLAGS:
        return api_codec_read_flags(decoder, field, member);
    default:
        return api_codec_reject(decoder, "can't be decoded");
    }
}
