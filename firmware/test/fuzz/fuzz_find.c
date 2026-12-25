/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "array_count.h"
#include "api_codec.h"
#include "fuzz.h"
#include "lights.h"
#include "wled_board.h"

#define FUZZ_FOUND_SIZE 32

static const char *const fuzz_paths[] = {
    "ver",
    "info.ver",
    "leds.count",
    "leds.maxseg",
    "leds.seglens.0",
    "current.cloud_cover",
    "hourly.cloud_cover.12",
    "version",
    "a.b.c.d.e.f",
    "0.0.0",
    "18446744073709551616",
};

#define FUZZ_PATHS ARRAY_COUNT(fuzz_paths)

void fuzz_find(const uint8_t *const data, const size_t size) {
    if (size < 2) return;
    char *const text = malloc(size);
    FUZZ_REQUIRE(text != NULL);
    memcpy(text, &data[2], size - 2);
    text[size - 2] = '\0';
    const size_t room = 1 + data[1] % FUZZ_FOUND_SIZE;
    char *const found = malloc(room);
    FUZZ_REQUIRE(found != NULL);
    memset(found, 'x', room);
    if (api_codec_find(text, fuzz_paths[data[0] % FUZZ_PATHS], found, room)) {
        FUZZ_REQUIRE(memchr(found, '\0', room) != NULL);
    }
    ApiLightsBoard board;
    if (wled_board_parse(text, &board)) {
        FUZZ_REQUIRE(memchr(board.version, '\0', sizeof(board.version)) != NULL && board.led_count >= 0);
    }
    free(found);
    free(text);
}
