/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "lights.h"

#define LIGHTS_BOARD_NUMBER_SIZE 24
#define LIGHTS_BOARD_VERSION_SIZE 128

static bool lights_board_number(const char *const text, const char *const path, long *const out) {
    char found[LIGHTS_BOARD_NUMBER_SIZE];
    if (!api_codec_find(text, path, found, sizeof(found))) return false;
    char *end = NULL;
    *out = strtol(found, &end, 10);
    return end != found && *end == '\0';
}

bool lights_board_parse(const char *const text, ApiLightsBoard *const out) {
    char version[LIGHTS_BOARD_VERSION_SIZE];
    long count = 0;
    const bool read = api_codec_find(text, "ver", version, sizeof(version))
                   && lights_board_number(text, "leds.count", &count)
                   && count >= 0;
    if (!read) return false;
    long segments = 0;
    *out = (ApiLightsBoard){
        .led_count = count,
        .segment_limit = lights_board_number(text, "leds.maxseg", &segments) ? segments : LIGHTS_HOUSE_LIMIT,
    };
    version[sizeof(out->version) - 1] = '\0';
    memcpy(out->version, version, sizeof(out->version));
    return true;
}
