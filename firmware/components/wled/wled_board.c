/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "wled_board.h"

#include <string.h>

#define WLED_BOARD_VERSION_SIZE 128
#define WLED_BOARD_SEGMENT_DEFAULT 32

bool wled_board_parse(const char *const text, ApiLightsBoard *const out) {
    char version[WLED_BOARD_VERSION_SIZE];
    int64_t count = 0;
    const bool read = api_codec_find(text, "ver", version, sizeof(version))
                   && api_codec_find_integer(text, "leds.count", &count)
                   && count >= 0;
    if (!read) return false;
    int64_t segments = 0;
    *out = (ApiLightsBoard){
        .led_count = count,
        .segment_limit = api_codec_find_integer(text, "leds.maxseg", &segments) ? segments : WLED_BOARD_SEGMENT_DEFAULT,
    };
    version[sizeof(out->version) - 1] = '\0';
    memcpy(out->version, version, sizeof(out->version));
    return true;
}
