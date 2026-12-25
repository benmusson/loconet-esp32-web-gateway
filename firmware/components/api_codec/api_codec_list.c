/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_codec_private.h"

ApiCodecEach api_codec_reader_each(
    ApiCodecReader *const reader,
    const char close,
    const ApiCodecItem item,
    void *const context
) {
    if (api_codec_reader_expect(reader, close)) return API_CODEC_EACH_CLOSED;
    do {
        if (!item(context)) return API_CODEC_EACH_STOPPED;
    } while (api_codec_reader_expect(reader, ','));
    return api_codec_reader_expect(reader, close) ? API_CODEC_EACH_CLOSED : API_CODEC_EACH_UNCLOSED;
}

size_t api_codec_field_index(const ApiCodecType *const type, const char *const name) {
    for (size_t i = 0; i < type->field_count; i++) {
        if (strcmp(type->fields[i].name, name) == 0) return i;
    }
    return type->field_count;
}
