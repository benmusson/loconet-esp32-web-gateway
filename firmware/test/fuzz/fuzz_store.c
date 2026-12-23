/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "codec_print.h"
#include "fuzz.h"
#include "fuzz_forms.h"
#include "json_store.h"
#include "perf_counters.h"

#define FUZZ_HEAD_SIZE 8
#define FUZZ_PART_LIMIT 34
#define FUZZ_PART_SIZE_LIMIT 4096
#define FUZZ_KEY_SIZE 8

typedef struct FuzzBytes {
    const uint8_t *data;
    size_t size;
    size_t at;
} FuzzBytes;

static uint8_t fuzz_byte(FuzzBytes *const bytes) {
    return bytes->at < bytes->size ? bytes->data[bytes->at++] : 0;
}

static size_t fuzz_take(FuzzBytes *const bytes, const size_t wanted) {
    const size_t left = bytes->size - bytes->at;
    return wanted < left ? wanted : left;
}

enum {
    FUZZ_PUT_HEAD = 0x01,
    FUZZ_PUT_WHOLE = 0x02,
    FUZZ_WHOLE_TEXT = 0x04,
    FUZZ_FIX_HEAD = 0x08,
    FUZZ_SET_B = 0x10,
    FUZZ_OTHER_SET = 0x20,
};

static void fuzz_put_head(FuzzBytes *const bytes, const uint8_t flags, uint8_t *const set, uint8_t *const parts) {
    uint8_t head[FUZZ_HEAD_SIZE] = {0};
    for (size_t i = 0; i < sizeof(head); i++) head[i] = fuzz_byte(bytes);
    *parts = fuzz_byte(bytes) % FUZZ_PART_LIMIT;
    *set = flags & FUZZ_SET_B ? 'b' : 'a';
    if (flags & FUZZ_FIX_HEAD) {
        head[0] = head[0] % 4;
        head[1] = *set;
        head[2] = *parts;
    }
    if (flags & FUZZ_PUT_HEAD) fake_nvs_put("head", head, sizeof(head), 0);
}

static void fuzz_put_parts(FuzzBytes *const bytes, const uint8_t flags, const uint8_t set, const uint8_t parts) {
    for (uint8_t i = 0; i < parts; i++) {
        const size_t wanted = ((size_t)fuzz_byte(bytes) << 8 | fuzz_byte(bytes)) % FUZZ_PART_SIZE_LIMIT;
        const size_t length = fuzz_take(bytes, wanted);
        char key[FUZZ_KEY_SIZE];
        snprintf(key, sizeof(key), "%c%02u", flags & FUZZ_OTHER_SET && i % 2 ? 'a' + 'b' - set : set, (unsigned)i);
        fake_nvs_put(key, &bytes->data[bytes->at], length, 0);
        bytes->at += length;
    }
}

static void fuzz_store_round_trip(const JsonStore *const store, const void *const loaded) {
    char *const first = api_codec_print_saved(store->saved, loaded);
    FUZZ_REQUIRE(first != NULL);
    fake_nvs_clear();
    FUZZ_REQUIRE(json_store_save(store, loaded) == ESP_OK);
    void *const again = calloc(1, store->saved->type->size);
    FUZZ_REQUIRE(again != NULL);
    FUZZ_REQUIRE(json_store_load(store, again));
    char *const second = api_codec_print_saved(store->saved, again);
    FUZZ_REQUIRE(second != NULL && strcmp(first, second) == 0);
    free(second);
    free(again);
    free(first);
}

void fuzz_store(const uint8_t *const data, const size_t size) {
    FuzzBytes bytes = {.data = data, .size = size, .at = 0};
    const FuzzForm *const form = fuzz_form(fuzz_byte(&bytes));
    const JsonStore store = {.partition = "nvs", .name = form->name, .saved = form->saved};
    const uint8_t flags = fuzz_byte(&bytes);
    fake_nvs_clear();
    uint8_t set = 'a';
    uint8_t parts = 0;
    fuzz_put_head(&bytes, flags, &set, &parts);
    fuzz_put_parts(&bytes, flags, set, parts);
    if (flags & FUZZ_PUT_WHOLE) {
        fake_nvs_put("config", &data[bytes.at], size - bytes.at, flags & FUZZ_WHOLE_TEXT ? 1 : 0);
    }
    const size_t held = perf_held(PERF_TAG_STORE).current;
    void *const loaded = calloc(1, store.saved->type->size);
    FUZZ_REQUIRE(loaded != NULL);
    if (json_store_load(&store, loaded)) fuzz_store_round_trip(&store, loaded);
    FUZZ_REQUIRE(perf_held(PERF_TAG_STORE).current == held);
    free(loaded);
    fake_nvs_clear();
}
