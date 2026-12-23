/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_codec.h"

#include <stdlib.h>
#include <string.h>

typedef struct JsonTyped {
    const ApiCodecType *type;
    const void *value;
} JsonTyped;

static bool json_write_typed(const void *const value, ApiCodecWriter *const writer) {
    const JsonTyped *const typed = value;
    return api_codec_write(typed->type, typed->value, writer, NULL);
}

typedef struct JsonText {
    char *text;
    size_t length;
} JsonText;

static bool json_append(void *const context, const char *const part, const size_t length) {
    JsonText *const out = context;
    char *const grown = realloc(out->text, out->length + length + 1);
    if (!grown) return false;
    memcpy(&grown[out->length], part, length);
    out->text = grown;
    out->length += length;
    out->text[out->length] = '\0';
    return true;
}

cJSON *json_written(const ApiCodecWrite write, const void *const value) {
    JsonText out = {.text = NULL, .length = 0};
    ApiCodecWriter writer;
    api_codec_writer_init(&writer, json_append, &out);
    const bool written = write(value, &writer) && api_codec_writer_end(&writer);
    cJSON *const json = written && out.text ? cJSON_Parse(out.text) : NULL;
    free(out.text);
    return json;
}

cJSON *json_of(const ApiCodecType *const type, const void *const value) {
    const JsonTyped typed = {.type = type, .value = value};
    return json_written(json_write_typed, &typed);
}

bool json_into(
    const ApiCodecType *const type,
    const cJSON *const json,
    void *const out,
    const ApiCodecMode mode,
    ApiError *const error
) {
    char *const text = json ? cJSON_PrintUnformatted(json) : NULL;
    const bool read = api_codec_read_text(type, text ? text : "", out, mode, error);
    cJSON_free(text);
    return read;
}
