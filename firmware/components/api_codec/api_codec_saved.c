/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <limits.h>

#include "api_codec_private.h"

#define API_CODEC_VERSION_SIZE 24

bool api_codec_saved_check(const ApiCodecSaved *const saved, const void *const value, ApiError *const error) {
    const char *const problem = saved->problem ? saved->problem(value) : NULL;
    if (!problem) return true;
    snprintf(error->message, sizeof(error->message), "%s", problem);
    return false;
}

bool api_codec_read_saved(
    const ApiCodecSaved *const saved,
    ApiCodecReader *const reader,
    const int version,
    void *const out,
    ApiError *const error
) {
    if (version < 1 || version > saved->version) {
        snprintf(error->message, sizeof(error->message), "version %d is unknown to this firmware", version);
        return false;
    }
    if (api_codec_read(saved->type, reader, out, API_CODEC_LENIENT, error, saved->pack)) {
        return api_codec_saved_check(saved, out, error);
    }
    if (reader->broken) snprintf(error->message, sizeof(error->message), "not JSON");
    return false;
}

bool api_codec_parse_saved(
    const ApiCodecSaved *const saved,
    const char *const text,
    void *const out,
    ApiError *const error
) {
    char found[API_CODEC_VERSION_SIZE];
    int64_t version = 1;
    const bool stated = api_codec_find(text, "version", found, sizeof(found));
    if (stated && !api_codec_find_integer(text, "version", &version)) version = 0;
    if (version < 0 || version > INT_MAX) version = 0;
    const char *at = text;
    ApiCodecReader reader;
    api_codec_reader_text(&reader, &at);
    return api_codec_read_saved(saved, &reader, (int)version, out, error);
}

bool api_codec_write_saved(const ApiCodecSaved *const saved, const void *const value, ApiCodecWriter *const writer) {
    char version[API_CODEC_VERSION_SIZE];
    snprintf(version, sizeof(version), "\"version\":%d}", saved->version);
    api_codec_write_raw(writer, "{", 1);
    const size_t opened = writer->total;
    api_codec_write_members(saved->type, value, writer, saved->pack);
    if (writer->total > opened) api_codec_write_raw(writer, ",", 1);
    api_codec_write_text(writer, version);
    return !writer->failed;
}

typedef struct ApiCodecSavedValue {
    const ApiCodecSaved *saved;
    const void *value;
} ApiCodecSavedValue;

static bool api_codec_write_saved_value(const void *const value, ApiCodecWriter *const writer) {
    const ApiCodecSavedValue *const pair = value;
    return api_codec_write_saved(pair->saved, pair->value, writer);
}

char *api_codec_print_saved(const ApiCodecSaved *const saved, const void *const value) {
    const ApiCodecSavedValue pair = {.saved = saved, .value = value};
    return api_codec_print(api_codec_write_saved_value, &pair);
}
