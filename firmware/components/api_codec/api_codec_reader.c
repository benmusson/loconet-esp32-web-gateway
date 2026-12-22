/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_codec_reader.h"

#define API_CODEC_DEEPEST 32

static size_t api_codec_read_text(void *const context, char *const buffer, const size_t size) {
    const char **const text = context;
    size_t length = 0;
    while (length < size && (*text)[length] != '\0') length++;
    memcpy(buffer, *text, length);
    *text += length;
    return length;
}

void api_codec_reader_init(ApiCodecReader *const reader, const ApiCodecRead read, void *const context) {
    *reader = (ApiCodecReader){.read = read, .context = context, .length = 0, .at = 0, .ended = false};
}

void api_codec_reader_text(ApiCodecReader *const reader, const char **const text) {
    api_codec_reader_init(reader, api_codec_read_text, text);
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

int api_codec_reader_peek(ApiCodecReader *const reader) {
    while (api_codec_reader_fill(reader)) {
        const char each = reader->chunk[reader->at];
        if (each != ' ' && each != '\t' && each != '\n' && each != '\r') return (unsigned char)each;
        reader->at++;
    }
    return -1;
}

bool api_codec_reader_expect(ApiCodecReader *const reader, const char wanted) {
    if (api_codec_reader_peek(reader) != wanted) return false;
    reader->at++;
    return true;
}

typedef struct ApiCodecCopy {
    char *out;
    size_t size;
    size_t length;
    bool fits;
} ApiCodecCopy;

static void api_codec_copy(ApiCodecCopy *const copy, const int each) {
    if (!copy->out) return;
    if (copy->length + 1 >= copy->size) {
        copy->fits = false;
        return;
    }
    copy->out[copy->length++] = (char)each;
}

static bool api_codec_reader_string(ApiCodecReader *const reader, ApiCodecCopy *const copy) {
    for (;;) {
        const int each = api_codec_reader_next(reader);
        if (each < 0) return false;
        api_codec_copy(copy, each);
        if (each == '"') return true;
        if (each == '\\') {
            const int escaped = api_codec_reader_next(reader);
            if (escaped < 0) return false;
            api_codec_copy(copy, escaped);
        }
    }
}

static bool api_codec_reader_value(ApiCodecReader *const reader, ApiCodecCopy *const copy) {
    if (api_codec_reader_peek(reader) < 0) return false;
    size_t depth = 0;
    for (;;) {
        const int each = api_codec_reader_peek(reader);
        if (each < 0) return depth == 0;
        if (depth == 0 && (each == ',' || each == '}' || each == ']')) return true;
        reader->at++;
        api_codec_copy(copy, each);
        if (each == '"') {
            if (!api_codec_reader_string(reader, copy)) return false;
        } else if (each == '{' || each == '[') {
            if (++depth > API_CODEC_DEEPEST) return false;
        } else if (each == '}' || each == ']') {
            depth--;
        }
        if (depth == 0 && (each == '"' || each == '}' || each == ']')) return true;
    }
}

ApiCodecTake api_codec_reader_take(ApiCodecReader *const reader, char *const out, const size_t size) {
    ApiCodecCopy copy = {.out = out, .size = size, .length = 0, .fits = true};
    const bool read = api_codec_reader_value(reader, &copy);
    out[copy.length] = '\0';
    if (!read) return API_CODEC_TAKE_BROKEN;
    return copy.fits ? API_CODEC_TAKE_OK : API_CODEC_TAKE_LONG;
}

bool api_codec_reader_skip(ApiCodecReader *const reader) {
    ApiCodecCopy copy = {.out = NULL, .size = 0, .length = 0, .fits = true};
    return api_codec_reader_value(reader, &copy);
}

bool api_codec_reader_key(ApiCodecReader *const reader, char *const out, const size_t size) {
    if (!api_codec_reader_expect(reader, '"')) return false;
    ApiCodecCopy copy = {.out = out, .size = size, .length = 0, .fits = true};
    if (!api_codec_reader_string(reader, &copy)) return false;
    out[copy.length > 0 ? copy.length - 1 : 0] = '\0';
    if (!copy.fits) out[0] = '\0';
    return api_codec_reader_expect(reader, ':');
}
