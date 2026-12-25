/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "fuzz_chunks.h"

#include <string.h>

#define FUZZ_RANDOM_LIMIT 300

static uint32_t fuzz_next(uint32_t *const seed) {
    *seed ^= *seed << 13;
    *seed ^= *seed >> 17;
    *seed ^= *seed << 5;
    return *seed;
}

static size_t fuzz_piece(FuzzChunks *const chunks, const size_t size) {
    switch (chunks->split) {
    case FUZZ_SPLIT_BYTES:
        return 1;
    case FUZZ_SPLIT_CHUNKS:
        return size;
    default:
        return 1 + fuzz_next(&chunks->seed) % FUZZ_RANDOM_LIMIT;
    }
}

static size_t fuzz_read(void *const context, char *const buffer, const size_t size) {
    FuzzChunks *const chunks = context;
    const size_t left = chunks->length - chunks->at;
    size_t taken = fuzz_piece(chunks, size);
    if (taken > size) taken = size;
    if (taken > left) taken = left;
    memcpy(buffer, &chunks->text[chunks->at], taken);
    chunks->at += taken;
    return taken;
}

void fuzz_chunks_reader(
    ApiCodecReader *const reader,
    FuzzChunks *const chunks,
    const char *const text,
    const size_t length,
    const FuzzSplit split
) {
    *chunks =
        (FuzzChunks){.text = text, .length = length, .at = 0, .split = split, .seed = 0x9e3779b9u ^ (uint32_t)length};
    api_codec_reader_init(reader, fuzz_read, chunks);
}
