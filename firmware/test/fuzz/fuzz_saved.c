/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "fuzz.h"
#include "fuzz_chunks.h"
#include "fuzz_json.h"
#include "fuzz_forms.h"

static void *fuzz_blank(const ApiCodecSaved *const saved) {
    void *const value = calloc(1, saved->type->size);
    FUZZ_REQUIRE(value != NULL);
    return value;
}

static void fuzz_saved_round_trip(const FuzzForm *const form, const void *const value) {
    char *const first = api_codec_print_saved(form->saved, value);
    FUZZ_REQUIRE(first != NULL);
    FUZZ_REQUIRE(fuzz_json_valid(first));
    void *const again = fuzz_blank(form->saved);
    ApiError error = {.message = ""};
    FUZZ_REQUIRE(api_codec_parse_saved(form->saved, first, again, &error));
    char *const second = api_codec_print_saved(form->saved, again);
    FUZZ_REQUIRE(second != NULL && strcmp(first, second) == 0);
    free(second);
    free(again);
    free(first);
}

void fuzz_saved(const uint8_t *const data, const size_t size) {
    if (size < 2) return;
    const FuzzForm *const form = fuzz_form(data[0]);
    const int version = (int)(data[1] % 8) - 1;
    char *const text = malloc(size - 1);
    FUZZ_REQUIRE(text != NULL);
    memcpy(text, &data[2], size - 2);
    text[size - 2] = '\0';
    void *const whole = fuzz_blank(form->saved);
    ApiError error = {.message = ""};
    if (api_codec_parse_saved(form->saved, text, whole, &error) && form->check(whole, &error)) {
        fuzz_saved_round_trip(form, whole);
    }
    FUZZ_REQUIRE(memchr(error.message, '\0', sizeof(error.message)) != NULL);
    void *const chunked = fuzz_blank(form->saved);
    ApiCodecReader reader;
    FuzzChunks chunks;
    fuzz_chunks_reader(&reader, &chunks, text, size - 2, (FuzzSplit)(data[1] / 8 % FUZZ_SPLIT_COUNT));
    error = (ApiError){.message = ""};
    if (api_codec_read_saved(form->saved, &reader, version, chunked, &error)) form->check(chunked, &error);
    FUZZ_REQUIRE(memchr(error.message, '\0', sizeof(error.message)) != NULL);
    free(chunked);
    free(whole);
    free(text);
}
