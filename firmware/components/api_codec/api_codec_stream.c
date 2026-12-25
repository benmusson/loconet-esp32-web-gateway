/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_codec_private.h"

typedef struct ApiCodecSpan {
    char *text;
    size_t size;
    size_t length;
} ApiCodecSpan;

bool api_codec_write_typed(const void *const typed, ApiCodecWriter *const writer) {
    const ApiCodecTyped *const pair = typed;
    return api_codec_write(pair->type, pair->value, writer, NULL);
}

bool api_codec_stream(
    ApiCodecWriter *const writer,
    const ApiCodecWrite write,
    const void *const value,
    const ApiCodecFlush flush,
    void *const context
) {
    api_codec_writer_init(writer, flush, context);
    return write(value, writer) && api_codec_writer_end(writer);
}

static bool api_codec_into(void *const context, const char *const part, const size_t length) {
    ApiCodecSpan *const span = context;
    if (length > span->size - span->length) return false;
    memcpy(&span->text[span->length], part, length);
    span->length += length;
    return true;
}

bool api_codec_fill(
    ApiCodecWriter *const writer,
    const ApiCodecWrite write,
    const void *const value,
    char *const out,
    const size_t size,
    size_t *const length
) {
    ApiCodecSpan span = {.text = out, .size = size, .length = 0};
    const bool filled = api_codec_stream(writer, write, value, api_codec_into, &span);
    *length = span.length;
    return filled;
}
