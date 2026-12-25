/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <errno.h>
#include <stdlib.h>
#include <string.h>

#include "api_codec_private.h"

#define API_CODEC_INTEGER_TEXT_SIZE 24
#define API_CODEC_DECIMAL 10

static bool api_codec_segment(const char **const path, char *const out, const size_t size) {
    const char *const end = strchr(*path, '.');
    const size_t length = end ? (size_t)(end - *path) : strlen(*path);
    if (length == 0 || length >= size) return false;
    memcpy(out, *path, length);
    out[length] = '\0';
    *path += end ? length + 1 : length;
    return true;
}

static bool api_codec_find_member(ApiCodecReader *const reader, const char *const name) {
    if (api_codec_reader_expect(reader, '}')) return false;
    do {
        char key[API_CODEC_NAME_SIZE];
        const ApiCodecString read = api_codec_reader_key(reader, key, sizeof(key));
        if (read == API_CODEC_STRING_BROKEN) return false;
        if (read == API_CODEC_STRING_OK && strcmp(key, name) == 0) return true;
        if (!api_codec_reader_skip(reader)) return false;
    } while (api_codec_reader_expect(reader, ','));
    return false;
}

static bool api_codec_find_item(ApiCodecReader *const reader, const char *const index) {
    char *end = NULL;
    const unsigned long wanted = strtoul(index, &end, 10);
    if (*end != '\0' || api_codec_reader_expect(reader, ']')) return false;
    for (unsigned long at = 0;; at++) {
        if (at == wanted) return true;
        if (!api_codec_reader_skip(reader) || !api_codec_reader_expect(reader, ',')) return false;
    }
}

bool api_codec_find(const char *const text, const char *const path, char *const out, const size_t size) {
    const char *at = text;
    ApiCodecReader reader;
    api_codec_reader_text(&reader, &at);
    const char *rest = path;
    while (*rest != '\0') {
        char segment[API_CODEC_NAME_SIZE];
        if (!api_codec_segment(&rest, segment, sizeof(segment))) return false;
        if (api_codec_reader_expect(&reader, '{')) {
            if (!api_codec_find_member(&reader, segment)) return false;
        } else if (!api_codec_reader_expect(&reader, '[') || !api_codec_find_item(&reader, segment)) {
            return false;
        }
    }
    return api_codec_reader_take(&reader, out, size);
}

bool api_codec_find_integer(const char *const text, const char *const path, int64_t *const out) {
    char found[API_CODEC_INTEGER_TEXT_SIZE];
    if (!api_codec_find(text, path, found, sizeof(found))) return false;
    char *end = NULL;
    errno = 0;
    const long long value = strtoll(found, &end, API_CODEC_DECIMAL);
    if (end == found || *end != '\0' || errno == ERANGE) return false;
    *out = value;
    return true;
}
