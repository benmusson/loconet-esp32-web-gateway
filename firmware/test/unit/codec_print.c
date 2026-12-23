/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "codec_print.h"

#include <stdlib.h>

char *api_codec_print(const ApiCodecWrite write, const void *const value) {
    ApiCodecWriter writer;
    if (!api_codec_stream(&writer, write, value, NULL, NULL)) return NULL;
    const size_t size = writer.total + 1;
    char *const text = malloc(size);
    size_t length = 0;
    if (!text || !api_codec_fill(&writer, write, value, text, size, &length)) {
        free(text);
        return NULL;
    }
    text[length] = '\0';
    return text;
}

char *api_codec_print_saved(const ApiCodecSaved *const saved, const void *const value) {
    const ApiCodecSavedValue pair = {.saved = saved, .value = value};
    return api_codec_print(api_codec_write_saved_value, &pair);
}
