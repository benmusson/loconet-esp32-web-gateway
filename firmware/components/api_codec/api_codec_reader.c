/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "array_count.h"
#include "api_codec_private.h"

#define API_CODEC_DEEPEST 32
#define API_CODEC_NUMBER_SIZE 64

static size_t api_codec_source_text(void *const context, char *const buffer, const size_t size) {
    const char **const text = context;
    size_t length = 0;
    while (length < size && (*text)[length] != '\0') length++;
    memcpy(buffer, *text, length);
    *text += length;
    return length;
}

void api_codec_reader_init(ApiCodecReader *const reader, const ApiCodecRead read, void *const context) {
    reader->read = read;
    reader->context = context;
    reader->length = 0;
    reader->at = 0;
    reader->ended = false;
    reader->broken = false;
}

void api_codec_reader_text(ApiCodecReader *const reader, const char **const text) {
    api_codec_reader_init(reader, api_codec_source_text, text);
}

static bool api_codec_reader_fill(ApiCodecReader *const reader) {
    if (reader->at < reader->length) return true;
    if (reader->ended) return false;
    reader->length = reader->read(reader->context, reader->chunk, sizeof(reader->chunk));
    reader->at = 0;
    reader->ended = reader->length == 0;
    return !reader->ended;
}

int api_codec_reader_next(ApiCodecReader *const reader) {
    return api_codec_reader_fill(reader) ? (unsigned char)reader->chunk[reader->at++] : -1;
}

static int api_codec_reader_look(ApiCodecReader *const reader) {
    return api_codec_reader_fill(reader) ? (unsigned char)reader->chunk[reader->at] : -1;
}

int api_codec_reader_peek(ApiCodecReader *const reader) {
    for (;;) {
        const int each = api_codec_reader_look(reader);
        if (each != ' ' && each != '\t' && each != '\n' && each != '\r') return each;
        reader->at++;
    }
}

bool api_codec_reader_expect(ApiCodecReader *const reader, const char wanted) {
    if (api_codec_reader_peek(reader) != (unsigned char)wanted) return false;
    reader->at++;
    return true;
}

bool api_codec_reader_word(ApiCodecReader *const reader, const char *const word) {
    if (api_codec_reader_peek(reader) != (unsigned char)word[0]) return false;
    for (const char *each = word; *each != '\0'; each++) {
        if (api_codec_reader_next(reader) != (unsigned char)*each) return false;
    }
    return true;
}

typedef struct ApiCodecPut {
    char *out;
    size_t size;
    size_t length;
} ApiCodecPut;

static void api_codec_put(ApiCodecPut *const put, const unsigned char byte) {
    if (put->out && put->length + 1 < put->size) put->out[put->length] = (char)byte;
    put->length++;
}

static int api_codec_hex(ApiCodecReader *const reader) {
    int value = 0;
    for (int i = 0; i < 4; i++) {
        const int each = api_codec_reader_next(reader);
        const int digit = each >= '0' && each <= '9' ? each - '0'
                        : each >= 'a' && each <= 'f' ? each - 'a' + 10
                        : each >= 'A' && each <= 'F' ? each - 'A' + 10
                                                     : -1;
        if (digit < 0) return -1;
        value = value * 16 + digit;
    }
    return value;
}

static long api_codec_code_point(ApiCodecReader *const reader) {
    const int first = api_codec_hex(reader);
    if (first < 0 || (first >= 0xDC00 && first <= 0xDFFF)) return -1;
    if (first < 0xD800 || first > 0xDBFF) return first;
    if (api_codec_reader_next(reader) != '\\' || api_codec_reader_next(reader) != 'u') return -1;
    const int second = api_codec_hex(reader);
    if (second < 0xDC00 || second > 0xDFFF) return -1;
    return 0x10000 + (((long)first - 0xD800) << 10) + (second - 0xDC00);
}

static void api_codec_put_utf8(ApiCodecPut *const put, const long point) {
    if (point < 0x80) {
        api_codec_put(put, (unsigned char)point);
    } else if (point < 0x800) {
        api_codec_put(put, (unsigned char)(0xC0 | (point >> 6)));
        api_codec_put(put, (unsigned char)(0x80 | (point & 0x3F)));
    } else if (point < 0x10000) {
        api_codec_put(put, (unsigned char)(0xE0 | (point >> 12)));
        api_codec_put(put, (unsigned char)(0x80 | ((point >> 6) & 0x3F)));
        api_codec_put(put, (unsigned char)(0x80 | (point & 0x3F)));
    } else {
        api_codec_put(put, (unsigned char)(0xF0 | (point >> 18)));
        api_codec_put(put, (unsigned char)(0x80 | ((point >> 12) & 0x3F)));
        api_codec_put(put, (unsigned char)(0x80 | ((point >> 6) & 0x3F)));
        api_codec_put(put, (unsigned char)(0x80 | (point & 0x3F)));
    }
}

static bool api_codec_escape(ApiCodecReader *const reader, ApiCodecPut *const put) {
    const int each = api_codec_reader_next(reader);
    static const char plain[] = "\"\\/bfnrt";
    static const char meant[] = "\"\\/\b\f\n\r\t";
    const char *const found = each > 0 ? strchr(plain, each) : NULL;
    if (found && each != 'u') {
        api_codec_put(put, (unsigned char)meant[found - plain]);
        return true;
    }
    if (each != 'u') return false;
    const long point = api_codec_code_point(reader);
    if (point < 0) return false;
    api_codec_put_utf8(put, point);
    return true;
}

static size_t api_codec_utf8_length(const int lead) {
    if (lead >= 0xC2 && lead <= 0xDF) return 2;
    if (lead >= 0xE0 && lead <= 0xEF) return 3;
    if (lead >= 0xF0 && lead <= 0xF4) return 4;
    return 0;
}

static bool api_codec_utf8_second(const int lead, const int second) {
    if (lead == 0xE0) return second >= 0xA0 && second <= 0xBF;
    if (lead == 0xED) return second >= 0x80 && second <= 0x9F;
    if (lead == 0xF0) return second >= 0x90 && second <= 0xBF;
    if (lead == 0xF4) return second >= 0x80 && second <= 0x8F;
    return second >= 0x80 && second <= 0xBF;
}

static bool api_codec_utf8(ApiCodecReader *const reader, ApiCodecPut *const put, const int lead) {
    const size_t length = api_codec_utf8_length(lead);
    if (length == 0) return false;
    api_codec_put(put, (unsigned char)lead);
    for (size_t i = 1; i < length; i++) {
        const int each = api_codec_reader_next(reader);
        const bool fits = i == 1 ? api_codec_utf8_second(lead, each) : each >= 0x80 && each <= 0xBF;
        if (!fits) return false;
        api_codec_put(put, (unsigned char)each);
    }
    return true;
}

static bool api_codec_string_byte(ApiCodecReader *const reader, ApiCodecPut *const put, const int each) {
    if (each == '\\') return api_codec_escape(reader, put);
    if (each < 0x20) return false;
    if (each >= 0x80) return api_codec_utf8(reader, put, each);
    api_codec_put(put, (unsigned char)each);
    return true;
}

ApiCodecString api_codec_reader_string(
    ApiCodecReader *const reader,
    char *const out,
    const size_t size,
    size_t *const length
) {
    if (!api_codec_reader_expect(reader, '"')) return API_CODEC_STRING_BROKEN;
    ApiCodecPut put = {.out = out, .size = size, .length = 0};
    for (;;) {
        const int each = api_codec_reader_next(reader);
        if (each < 0) return API_CODEC_STRING_BROKEN;
        if (each == '"') break;
        if (!api_codec_string_byte(reader, &put, each)) return API_CODEC_STRING_BROKEN;
    }
    if (out && size > 0) out[put.length < size ? put.length : size - 1] = '\0';
    if (length) *length = put.length;
    return out && put.length >= size ? API_CODEC_STRING_LONG : API_CODEC_STRING_OK;
}

static bool api_codec_is_number_character(const int each) {
    return (each >= '0' && each <= '9') || each == '-' || each == '+' || each == '.' || each == 'e' || each == 'E';
}

static size_t api_codec_reader_token(ApiCodecReader *const reader, char *const out, const size_t size) {
    api_codec_reader_peek(reader);
    size_t length = 0;
    while (api_codec_is_number_character(api_codec_reader_look(reader)) && length + 1 < size) {
        out[length++] = (char)api_codec_reader_next(reader);
    }
    out[length] = '\0';
    return length;
}

static const char *api_codec_digits(const char *at) {
    if (*at < '0' || *at > '9') return NULL;
    while (*at >= '0' && *at <= '9') at++;
    return at;
}

static bool api_codec_json_number(const char *at) {
    if (*at == '-') at++;
    at = *at == '0' ? at + 1 : api_codec_digits(at);
    if (at && *at == '.') at = api_codec_digits(at + 1);
    if (at && (*at == 'e' || *at == 'E')) {
        at++;
        if (*at == '+' || *at == '-') at++;
        at = api_codec_digits(at);
    }
    return at && *at == '\0';
}

bool api_codec_reader_number(ApiCodecReader *const reader, double *const out) {
    char token[API_CODEC_NUMBER_SIZE];
    const size_t length = api_codec_reader_token(reader, token, sizeof(token));
    if (length == 0 || !api_codec_json_number(token)) return false;
    char *end = NULL;
    *out = strtod(token, &end);
    return end == &token[length];
}

static bool api_codec_reader_skip_at(ApiCodecReader *reader, size_t depth);

typedef struct ApiCodecSkip {
    ApiCodecReader *reader;
    size_t depth;
} ApiCodecSkip;

static bool api_codec_reader_skip_member(void *const context) {
    const ApiCodecSkip *const skip = context;
    if (api_codec_reader_key(skip->reader, NULL, 0) == API_CODEC_STRING_BROKEN) return false;
    return api_codec_reader_skip_at(skip->reader, skip->depth + 1);
}

static bool api_codec_reader_skip_item(void *const context) {
    const ApiCodecSkip *const skip = context;
    return api_codec_reader_skip_at(skip->reader, skip->depth + 1);
}

static bool api_codec_reader_skip_object(ApiCodecReader *const reader, const size_t depth) {
    ApiCodecSkip skip = {.reader = reader, .depth = depth};
    return api_codec_reader_each(reader, '}', api_codec_reader_skip_member, &skip) == API_CODEC_EACH_CLOSED;
}

static bool api_codec_reader_skip_array(ApiCodecReader *const reader, const size_t depth) {
    ApiCodecSkip skip = {.reader = reader, .depth = depth};
    return api_codec_reader_each(reader, ']', api_codec_reader_skip_item, &skip) == API_CODEC_EACH_CLOSED;
}

static bool api_codec_reader_skip_at(ApiCodecReader *const reader, const size_t depth) {
    if (depth > API_CODEC_DEEPEST) return false;
    const int each = api_codec_reader_peek(reader);
    if (each == '{') return api_codec_reader_expect(reader, '{') && api_codec_reader_skip_object(reader, depth);
    if (each == '[') return api_codec_reader_expect(reader, '[') && api_codec_reader_skip_array(reader, depth);
    if (each == '"') return api_codec_reader_string(reader, NULL, 0, NULL) == API_CODEC_STRING_OK;
    if (each == 't') return api_codec_reader_word(reader, "true");
    if (each == 'f') return api_codec_reader_word(reader, "false");
    if (each == 'n') return api_codec_reader_word(reader, "null");
    double number;
    return api_codec_reader_number(reader, &number);
}

bool api_codec_reader_skip(ApiCodecReader *const reader) {
    return api_codec_reader_skip_at(reader, 0);
}

bool api_codec_reader_take(ApiCodecReader *const reader, char *const out, const size_t size) {
    const int each = api_codec_reader_peek(reader);
    if (each == '"') return api_codec_reader_string(reader, out, size, NULL) == API_CODEC_STRING_OK;
    if (each == '{' || each == '[') return false;
    static const char *const words[] = {"true", "false", "null"};
    for (size_t i = 0; i < ARRAY_COUNT(words); i++) {
        if (each != words[i][0]) continue;
        if (!api_codec_reader_word(reader, words[i]) || strlen(words[i]) >= size) return false;
        strcpy(out, words[i]);
        return true;
    }
    const size_t length = api_codec_reader_token(reader, out, size);
    return length > 0 && !api_codec_is_number_character(api_codec_reader_look(reader));
}

ApiCodecString api_codec_reader_key(ApiCodecReader *const reader, char *const out, const size_t size) {
    const ApiCodecString key = api_codec_reader_string(reader, out, size, NULL);
    if (key == API_CODEC_STRING_BROKEN || !api_codec_reader_expect(reader, ':')) return API_CODEC_STRING_BROKEN;
    return key;
}
