/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdarg.h>
#include <stdio.h>

#include "api_codec_private.h"

static void api_codec_append_text(ApiCodecDecoder *const decoder, const char *const text) {
    const size_t room = sizeof(decoder->path) - 1;
    for (const char *each = text; *each != '\0' && decoder->length < room; each++) {
        decoder->path[decoder->length++] = *each;
    }
    decoder->path[decoder->length] = '\0';
}

size_t api_codec_enter(ApiCodecDecoder *const decoder, const char *const name) {
    const size_t length = decoder->length;
    if (length > 0) api_codec_append_text(decoder, ".");
    api_codec_append_text(decoder, name);
    return length;
}

size_t api_codec_enter_item(ApiCodecDecoder *const decoder, const size_t index) {
    const size_t length = decoder->length;
    char digits[24];
    size_t at = sizeof(digits) - 1;
    digits[at] = '\0';
    size_t rest = index;
    do {
        digits[--at] = (char)('0' + rest % 10);
        rest /= 10;
    } while (rest > 0 && at > 0);
    api_codec_append_text(decoder, "[");
    api_codec_append_text(decoder, &digits[at]);
    api_codec_append_text(decoder, "]");
    return length;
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

bool api_codec_reject_syntax(ApiCodecDecoder *const decoder) {
    decoder->reader->broken = true;
    return api_codec_reject(decoder, "is not valid JSON");
}

bool api_codec_mismatch(ApiCodecDecoder *const decoder, const char *const problem) {
    const int each = api_codec_reader_peek(decoder->reader);
    const bool starts = each == '{'
                     || each == '['
                     || each == '"'
                     || each == 't'
                     || each == 'f'
                     || each == 'n'
                     || each == '-'
                     || (each >= '0' && each <= '9');
    return starts ? api_codec_reject(decoder, "%s", problem) : api_codec_reject_syntax(decoder);
}
