/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "village_saved.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "village_pack.h"

static cJSON *village_saved_unpack(const ApiCodecField *const field, cJSON *const item) {
    return cJSON_IsArray(item) ? village_unpack_item(field->name, item) : item;
}

static cJSON *village_saved_pack(const ApiCodecField *const field, cJSON *const item) {
    return village_pack_item(field->name, item);
}

bool village_saved_read(
    ApiCodecReader *const reader,
    const int version,
    VillageConfig *const out,
    ApiError *const error
) {
    if (version < VILLAGE_SAVED_FIRST_VERSION || version > VILLAGE_SAVED_VERSION) {
        snprintf(error->message, sizeof(error->message), "version %d is unknown to this firmware", version);
        return false;
    }
    if (!api_codec_read(&api_village_config_codec, reader, out, API_CODEC_LENIENT, error, village_saved_unpack)) {
        return false;
    }
    const char *const problem = village_config_problem(out);
    if (!problem) return true;
    snprintf(error->message, sizeof(error->message), "%s", problem);
    return false;
}

bool village_saved_parse(const char *const text, VillageConfig *const out, ApiError *const error) {
    double version = VILLAGE_SAVED_FIRST_VERSION;
    api_codec_find_number(text, "version", &version);
    const char *at = text;
    ApiCodecReader reader;
    api_codec_reader_text(&reader, &at);
    return village_saved_read(&reader, (int)version, out, error);
}

bool village_saved_write(const VillageConfig *const config, ApiCodecWriter *const writer) {
    char version[24];
    snprintf(version, sizeof(version), ",\"version\":%d}", VILLAGE_SAVED_VERSION);
    api_codec_write_raw(writer, "{", 1);
    api_codec_write_members(&api_village_config_codec, config, writer, village_saved_pack);
    api_codec_write_text(writer, version);
    return api_codec_writer_end(writer);
}

typedef struct VillageSavedText {
    char *text;
    size_t length;
} VillageSavedText;

static bool village_saved_fill(void *const context, const char *const part, const size_t length) {
    VillageSavedText *const out = context;
    memcpy(&out->text[out->length], part, length);
    out->length += length;
    return true;
}

char *village_saved_print(const VillageConfig *const config) {
    ApiCodecWriter *const writer = malloc(sizeof(ApiCodecWriter));
    if (!writer) return NULL;
    api_codec_writer_init(writer, NULL, NULL);
    VillageSavedText out = {.text = NULL, .length = 0};
    if (village_saved_write(config, writer)) out.text = malloc(writer->total + 1);
    if (out.text) {
        api_codec_writer_init(writer, village_saved_fill, &out);
        village_saved_write(config, writer);
        out.text[out.length] = '\0';
    }
    free(writer);
    return out.text;
}
