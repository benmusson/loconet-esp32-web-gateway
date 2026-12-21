/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdarg.h>
#include <stdio.h>

#include "api_codec_private.h"

static size_t api_codec_append(ApiCodecDecoder *const decoder, const char *const format, ...) {
    const size_t length = decoder->length;
    va_list arguments;
    va_start(arguments, format);
    const int written = vsnprintf(&decoder->path[length], sizeof(decoder->path) - length, format, arguments);
    va_end(arguments);
    if (written > 0) decoder->length += (size_t)written;
    if (decoder->length >= sizeof(decoder->path)) decoder->length = sizeof(decoder->path) - 1;
    return length;
}

size_t api_codec_enter(ApiCodecDecoder *const decoder, const char *const name) {
    return api_codec_append(decoder, decoder->length == 0 ? "%s" : ".%s", name);
}

size_t api_codec_enter_item(ApiCodecDecoder *const decoder, const size_t index) {
    return api_codec_append(decoder, "[%u]", (unsigned)index);
}

void api_codec_leave(ApiCodecDecoder *const decoder, const size_t length) {
    decoder->length = length;
    decoder->path[length] = '\0';
}

bool api_codec_reject(ApiCodecDecoder *const decoder, const char *const format, ...) {
    char *const message = decoder->error->message;
    const size_t size = sizeof(decoder->error->message);
    const int written = snprintf(message, size, "%s: ", decoder->length == 0 ? "body" : decoder->path);
    const size_t length = written > 0 && (size_t)written < size ? (size_t)written : size - 1;
    va_list arguments;
    va_start(arguments, format);
    vsnprintf(&message[length], size - length, format, arguments);
    va_end(arguments);
    return false;
}
