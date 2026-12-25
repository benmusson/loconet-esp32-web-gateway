/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_codec_private.h"

static size_t api_codec_sequence_length(const unsigned char lead) {
    if (lead >= 0xF0) return 4;
    if (lead >= 0xE0) return 3;
    return lead >= 0xC0 ? 2 : 1;
}

static void api_codec_cut_whole(char *const text) {
    size_t length = strlen(text);
    size_t start = length;
    while (start > 0 && ((unsigned char)text[start - 1] & 0xC0) == 0x80) start--;
    if (start == 0) return;
    const size_t lead = start - 1;
    if (lead + api_codec_sequence_length((unsigned char)text[lead]) > length) text[lead] = '\0';
}

typedef struct ApiCodecStrings {
    ApiCodecReader *reader;
    char *buffer;
    size_t size;
    ApiCodecEachString each;
    void *context;
} ApiCodecStrings;

static bool api_codec_next_string(void *const context) {
    const ApiCodecStrings *const strings = context;
    const ApiCodecString read = api_codec_reader_string(strings->reader, strings->buffer, strings->size, NULL);
    if (read == API_CODEC_STRING_BROKEN) return false;
    if (read == API_CODEC_STRING_LONG) api_codec_cut_whole(strings->buffer);
    strings->each(strings->context, strings->buffer);
    return true;
}

bool api_codec_each_string(
    const char *const text,
    char *const buffer,
    const size_t size,
    const ApiCodecEachString each,
    void *const context
) {
    const char *at = text;
    ApiCodecReader reader;
    api_codec_reader_text(&reader, &at);
    if (!api_codec_reader_expect(&reader, '[')) return false;
    ApiCodecStrings strings = {.reader = &reader, .buffer = buffer, .size = size, .each = each, .context = context};
    return api_codec_reader_each(&reader, ']', api_codec_next_string, &strings) == API_CODEC_EACH_CLOSED;
}
