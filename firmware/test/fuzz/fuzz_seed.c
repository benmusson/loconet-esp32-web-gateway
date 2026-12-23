/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "codec_print.h"
#include "api_types.h"
#include "fuzz_forms.h"

#define FUZZ_SEED_PART 2048
#define FUZZ_SEED_HEAD_SET_A 'a'
#define FUZZ_SEED_FLAGS_PARTS 0x09
#define FUZZ_SEED_FLAGS_WHOLE 0x06

static const ApiCodecType *const fuzz_seed_types[] = {
    &api_train_config_codec,
    &api_lights_config_codec,
    &api_village_config_codec,
};

static char *fuzz_seed_read(const char *const path) {
    FILE *const file = fopen(path, "rb");
    if (!file) return NULL;
    fseek(file, 0, SEEK_END);
    const long length = ftell(file);
    fseek(file, 0, SEEK_SET);
    char *const text = malloc((size_t)length + 1);
    const size_t read = text ? fread(text, 1, (size_t)length, file) : 0;
    fclose(file);
    if (text) text[read] = '\0';
    return text;
}

static void fuzz_seed_write(const char *const path, const void *const data, const size_t size) {
    FILE *const file = fopen(path, "wb");
    if (!file) return;
    fwrite(data, 1, size, file);
    fclose(file);
}

static void fuzz_seed_saved(
    const char *const folder,
    const char *const name,
    const uint8_t form,
    const char *const saved
) {
    const size_t length = strlen(saved);
    uint8_t *const seed = malloc(length + 2);
    seed[0] = form;
    seed[1] = 2;
    memcpy(&seed[2], saved, length);
    char path[512];
    snprintf(path, sizeof(path), "%s/saved/%s", folder, name);
    fuzz_seed_write(path, seed, length + 2);
    free(seed);
}

static void fuzz_seed_store(
    const char *const folder,
    const char *const name,
    const uint8_t form,
    const char *const saved,
    const int version
) {
    const size_t length = strlen(saved);
    const size_t parts = (length + FUZZ_SEED_PART - 1) / FUZZ_SEED_PART;
    uint8_t *const seed = malloc(length + 12 + parts * 2);
    size_t at = 0;
    seed[at++] = form;
    seed[at++] = FUZZ_SEED_FLAGS_PARTS;
    const uint8_t head[8] = {(uint8_t)version, FUZZ_SEED_HEAD_SET_A, (uint8_t)parts, 0, 0, 0, 0, 0};
    memcpy(&seed[at], head, sizeof(head));
    at += sizeof(head);
    seed[at++] = (uint8_t)parts;
    for (size_t i = 0; i < parts; i++) {
        const size_t piece =
            length - i * FUZZ_SEED_PART < FUZZ_SEED_PART ? length - i * FUZZ_SEED_PART : FUZZ_SEED_PART;
        seed[at++] = (uint8_t)(piece >> 8);
        seed[at++] = (uint8_t)piece;
        memcpy(&seed[at], &saved[i * FUZZ_SEED_PART], piece);
        at += piece;
    }
    char path[512];
    snprintf(path, sizeof(path), "%s/store/%s", folder, name);
    fuzz_seed_write(path, seed, at);
    seed[1] = FUZZ_SEED_FLAGS_WHOLE;
    memcpy(&seed[2], saved, length);
    snprintf(path, sizeof(path), "%s/store/%s-whole", folder, name);
    fuzz_seed_write(path, seed, length + 2);
    free(seed);
}

int main(const int argc, char **const argv) {
    if (argc < 4) {
        fprintf(stderr, "usage: fuzz_seed <corpus folder> <train|lights|village> <API JSON>...\n");
        return 2;
    }
    const uint8_t form = strcmp(argv[2], "train") == 0 ? 0 : strcmp(argv[2], "lights") == 0 ? 1 : 2;
    for (int i = 3; i < argc; i++) {
        char *const text = fuzz_seed_read(argv[i]);
        void *const value = calloc(1, fuzz_seed_types[form]->size);
        ApiError error = {.message = ""};
        if (!text || !api_codec_read_text(fuzz_seed_types[form], text, value, API_CODEC_STRICT, &error)) {
            fprintf(stderr, "%s: %s\n", argv[i], error.message);
        } else {
            char *const saved = api_codec_print_saved(fuzz_form(form)->saved, value);
            const char *const slash = strrchr(argv[i], '/');
            const char *const name = slash ? slash + 1 : argv[i];
            fuzz_seed_saved(argv[1], name, form, saved);
            fuzz_seed_store(argv[1], name, form, saved, fuzz_form(form)->saved->version);
            free(saved);
        }
        free(value);
        free(text);
    }
    return 0;
}
