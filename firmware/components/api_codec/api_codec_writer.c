/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <float.h>
#include <limits.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "api_codec_private.h"

#define API_CODEC_NUMBER_SIZE 32
#define API_CODEC_ESCAPE_SIZE 8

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

static const char *api_codec_escape(const unsigned char byte, char *const out) {
    switch (byte) {
    case '"':
        return "\\\"";
    case '\\':
        return "\\\\";
    case '\b':
        return "\\b";
    case '\f':
        return "\\f";
    case '\n':
        return "\\n";
    case '\r':
        return "\\r";
    case '\t':
        return "\\t";
    default:
        snprintf(out, API_CODEC_ESCAPE_SIZE, "\\u%04x", byte);
        return out;
    }
}

void api_codec_write_string(ApiCodecWriter *const writer, const char *const text) {
    api_codec_write_raw(writer, "\"", 1);
    size_t plain = 0;
    for (size_t at = 0; text[at] != '\0'; at++) {
        const unsigned char byte = (unsigned char)text[at];
        if (byte >= 32 && byte != '"' && byte != '\\') continue;
        api_codec_write_raw(writer, &text[plain], at - plain);
        char escaped[API_CODEC_ESCAPE_SIZE];
        api_codec_write_text(writer, api_codec_escape(byte, escaped));
        plain = at + 1;
    }
    api_codec_write_text(writer, &text[plain]);
    api_codec_write_raw(writer, "\"", 1);
}

static bool api_codec_same(const double a, const double b) {
    const double largest = fabs(a) > fabs(b) ? fabs(a) : fabs(b);
    return fabs(a - b) <= largest * DBL_EPSILON;
}

void api_codec_write_number(ApiCodecWriter *const writer, const int64_t value) {
    char text[API_CODEC_NUMBER_SIZE];
    if (value >= INT_MIN && value <= INT_MAX) {
        snprintf(text, sizeof(text), "%d", (int)value);
    } else {
        const double number = (double)value;
        snprintf(text, sizeof(text), "%1.15g", number);
        if (!api_codec_same(strtod(text, NULL), number)) snprintf(text, sizeof(text), "%1.17g", number);
    }
    api_codec_write_text(writer, text);
}

void api_codec_write_bool(ApiCodecWriter *const writer, const bool value) {
    api_codec_write_text(writer, value ? "true" : "false");
}

ApiCodecObject api_codec_object_begin(ApiCodecWriter *const writer) {
    api_codec_write_raw(writer, "{", 1);
    return (ApiCodecObject){.writer = writer, .first = true};
}

void api_codec_object_key(ApiCodecObject *const object, const char *const name) {
    if (!object->first) api_codec_write_raw(object->writer, ",", 1);
    object->first = false;
    api_codec_write_string(object->writer, name);
    api_codec_write_raw(object->writer, ":", 1);
}

void api_codec_object_end(ApiCodecObject *const object) {
    api_codec_write_raw(object->writer, "}", 1);
}

typedef struct ApiCodecFill {
    char *text;
    size_t length;
} ApiCodecFill;

static bool api_codec_fill(void *const context, const char *const part, const size_t length) {
    ApiCodecFill *const out = context;
    memcpy(&out->text[out->length], part, length);
    out->length += length;
    return true;
}

char *api_codec_print(const ApiCodecWrite write, const void *const value) {
    ApiCodecWriter *const writer = malloc(sizeof(ApiCodecWriter));
    if (!writer) return NULL;
    api_codec_writer_init(writer, NULL, NULL);
    ApiCodecFill out = {.text = NULL, .length = 0};
    if (write(value, writer) && api_codec_writer_end(writer)) out.text = malloc(writer->total + 1);
    if (out.text) {
        api_codec_writer_init(writer, api_codec_fill, &out);
        write(value, writer);
        api_codec_writer_end(writer);
        out.text[out.length] = '\0';
    }
    free(writer);
    return out.text;
}
