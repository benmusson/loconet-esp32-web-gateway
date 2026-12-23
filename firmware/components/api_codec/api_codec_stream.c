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

ApiCodecStreamed api_codec_stream(
    const ApiCodecWrite write,
    const void *const value,
    const ApiCodecFlush flush,
    void *const context,
    const PerfTag tag,
    size_t *const total
) {
    ApiCodecWriter *const writer = perf_malloc(tag, sizeof(ApiCodecWriter));
    if (!writer) return API_CODEC_STREAM_NO_MEMORY;
    api_codec_writer_init(writer, flush, context);
    const bool written = write(value, writer) && api_codec_writer_end(writer);
    if (total) *total = writer->total;
    perf_free(writer);
    return written ? API_CODEC_STREAMED : API_CODEC_STREAM_FAILED;
}

bool api_codec_measure(const ApiCodecWrite write, const void *const value, const PerfTag tag, size_t *const length) {
    return api_codec_stream(write, value, NULL, NULL, tag, length) == API_CODEC_STREAMED;
}

static bool api_codec_into(void *const context, const char *const part, const size_t length) {
    ApiCodecSpan *const span = context;
    if (length > span->size - span->length) return false;
    memcpy(&span->text[span->length], part, length);
    span->length += length;
    return true;
}

bool api_codec_fill(
    const ApiCodecWrite write,
    const void *const value,
    const PerfTag tag,
    char *const out,
    const size_t size
) {
    ApiCodecSpan span = {.text = out, .size = size, .length = 0};
    return api_codec_stream(write, value, api_codec_into, &span, tag, NULL) == API_CODEC_STREAMED
        && span.length == size;
}
