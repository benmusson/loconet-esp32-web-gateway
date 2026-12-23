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
    if (api_codec_reader_expect(&reader, ']')) return true;
    do {
        const ApiCodecString read = api_codec_reader_string(&reader, buffer, size, NULL);
        if (read == API_CODEC_STRING_BROKEN) return false;
        if (read == API_CODEC_STRING_LONG) api_codec_cut_whole(buffer);
        each(context, buffer);
    } while (api_codec_reader_expect(&reader, ','));
    return api_codec_reader_expect(&reader, ']');
}
