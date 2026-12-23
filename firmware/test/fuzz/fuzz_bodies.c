/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "api_types.h"
#include "fuzz.h"
#include "fuzz_chunks.h"
#include "fuzz_json.h"

#define FUZZ_BODY_LIMIT (128 * 1024)

static const ApiCodecType *const fuzz_body_types[] = {
    &api_set_power_body_codec,
    &api_set_switch_body_codec,
    &api_acquire_throttle_body_codec,
    &api_drive_throttle_body_codec,
    &api_train_drive_codec,
    &api_train_config_codec,
    &api_lights_switch_codec,
    &api_lights_config_codec,
    &api_village_config_codec,
    &api_set_network_body_codec,
    &api_time_settings_codec,
    &api_clock_set_codec,
    &api_train_learn_codec,
};

#define FUZZ_BODY_TYPES (sizeof(fuzz_body_types) / sizeof(fuzz_body_types[0]))

typedef struct FuzzDecoded {
    bool read;
    ApiError error;
    void *value;
} FuzzDecoded;

static FuzzDecoded fuzz_decode(
    const ApiCodecType *const type,
    const char *const text,
    const size_t length,
    const FuzzSplit split
) {
    FuzzDecoded decoded = {.read = false, .error = {.message = ""}, .value = calloc(1, type->size)};
    FUZZ_REQUIRE(decoded.value != NULL);
    ApiCodecReader reader;
    FuzzChunks chunks;
    fuzz_chunks_reader(&reader, &chunks, text, length, split);
    decoded.read = api_codec_read(type, &reader, decoded.value, API_CODEC_STRICT, &decoded.error, NULL);
    FUZZ_REQUIRE(memchr(decoded.error.message, '\0', sizeof(decoded.error.message)) != NULL);
    FUZZ_REQUIRE(decoded.read || decoded.error.message[0] != '\0');
    return decoded;
}

typedef struct FuzzTyped {
    const ApiCodecType *type;
    const void *value;
} FuzzTyped;

static bool fuzz_write_typed(const void *const value, ApiCodecWriter *const writer) {
    const FuzzTyped *const typed = value;
    return api_codec_write(typed->type, typed->value, writer, NULL);
}

static char *fuzz_encode(const ApiCodecType *const type, const void *const value) {
    const FuzzTyped typed = {.type = type, .value = value};
    char *const text = api_codec_print(fuzz_write_typed, &typed);
    FUZZ_REQUIRE(text != NULL);
    FUZZ_REQUIRE(fuzz_json_valid(text));
    return text;
}

static void fuzz_round_trip(const ApiCodecType *const type, const void *const value) {
    char *const first = fuzz_encode(type, value);
    const FuzzDecoded again = fuzz_decode(type, first, strlen(first), FUZZ_SPLIT_RANDOM);
    FUZZ_REQUIRE(again.read);
    char *const second = fuzz_encode(type, again.value);
    FUZZ_REQUIRE(strcmp(first, second) == 0);
    free(first);
    free(second);
    free(again.value);
}

void fuzz_bodies(const uint8_t *const data, const size_t size) {
    if (size < 1 || size > FUZZ_BODY_LIMIT) return;
    const ApiCodecType *const type = fuzz_body_types[data[0] % FUZZ_BODY_TYPES];
    const char *const text = (const char *)&data[1];
    const size_t length = size - 1;
    FuzzDecoded decoded[FUZZ_SPLIT_COUNT];
    for (int split = 0; split < FUZZ_SPLIT_COUNT; split++) {
        decoded[split] = fuzz_decode(type, text, length, (FuzzSplit)split);
    }
    for (int split = 1; split < FUZZ_SPLIT_COUNT; split++) {
        FUZZ_REQUIRE(decoded[split].read == decoded[0].read);
        FUZZ_REQUIRE(strcmp(decoded[split].error.message, decoded[0].error.message) == 0);
    }
    if (decoded[0].read) fuzz_round_trip(type, decoded[0].value);
    for (int split = 0; split < FUZZ_SPLIT_COUNT; split++) free(decoded[split].value);
}
