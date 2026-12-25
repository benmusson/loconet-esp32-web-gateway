/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "fuzz_large.h"

#include <stdlib.h>
#include <string.h>
#include <time.h>

#include "array_count.h"
#include "api_types.h"
#include "fuzz.h"
#include "fuzz_chunks.h"

#define FUZZ_LARGE_SIZE (10u * 1024u * 1024u)
#define FUZZ_LARGE_SECONDS 5.0

typedef void (*FuzzFill)(char *text, size_t size);

static void fuzz_fill_spaces(char *const text, const size_t size) {
    static const char tail[] = "{\"state\":\"on\"}";
    memset(text, ' ', size);
    memcpy(&text[size - sizeof(tail) + 1], tail, sizeof(tail) - 1);
}

static void fuzz_fill_nesting(char *const text, const size_t size) {
    static const char head[] = "{\"state\":\"on\",\"x\":";
    memcpy(text, head, sizeof(head) - 1);
    memset(&text[sizeof(head) - 1], '[', size - sizeof(head) + 1);
}

static void fuzz_fill_string(char *const text, const size_t size) {
    static const char head[] = "{\"state\":\"";
    memcpy(text, head, sizeof(head) - 1);
    for (size_t at = sizeof(head) - 1; at < size; at++) text[at] = at % 2 ? '\\' : 'n';
}

static void fuzz_fill_number(char *const text, const size_t size) {
    static const char head[] = "{\"address\":";
    memcpy(text, head, sizeof(head) - 1);
    memset(&text[sizeof(head) - 1], '9', size - sizeof(head) + 1);
}

typedef struct FuzzLarge {
    const char *name;
    const ApiCodecType *type;
    FuzzFill fill;
    bool read;
} FuzzLarge;

static const FuzzLarge fuzz_larges[] = {
    {.name = "10 MB of spaces before a body",
     .type = &api_set_power_body_codec,
     .fill = fuzz_fill_spaces,
     .read = true},
    {.name = "10 MB of open brackets", .type = &api_set_power_body_codec, .fill = fuzz_fill_nesting, .read = false},
    {.name = "an unterminated 10 MB string",
     .type = &api_set_power_body_codec,
     .fill = fuzz_fill_string,
     .read = false},
    {.name = "a 10 MB number", .type = &api_acquire_throttle_body_codec, .fill = fuzz_fill_number, .read = false},
};

static double fuzz_seconds(const clock_t since) {
    return (double)(clock() - since) / CLOCKS_PER_SEC;
}

void fuzz_large_inputs(void) {
    char *const text = malloc(FUZZ_LARGE_SIZE);
    FUZZ_REQUIRE(text != NULL);
    for (size_t i = 0; i < ARRAY_COUNT(fuzz_larges); i++) {
        const FuzzLarge *const large = &fuzz_larges[i];
        large->fill(text, FUZZ_LARGE_SIZE);
        void *const out = calloc(1, large->type->size);
        FUZZ_REQUIRE(out != NULL);
        ApiCodecReader reader;
        FuzzChunks chunks;
        fuzz_chunks_reader(&reader, &chunks, text, FUZZ_LARGE_SIZE, FUZZ_SPLIT_CHUNKS);
        ApiError error = {.message = ""};
        const clock_t started = clock();
        const bool read = api_codec_read(large->type, &reader, out, API_CODEC_STRICT, &error, NULL);
        FUZZ_REQUIRE(read == large->read);
        FUZZ_REQUIRE(read || error.message[0] != '\0');
        FUZZ_REQUIRE(fuzz_seconds(started) < FUZZ_LARGE_SECONDS);
        free(out);
    }
    free(text);
}
