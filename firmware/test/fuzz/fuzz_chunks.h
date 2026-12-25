/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef FUZZ_CHUNKS_H
#define FUZZ_CHUNKS_H

#include <stddef.h>
#include <stdint.h>

#include "api_codec.h"

/** @brief How text is handed to the reader: a byte at a time, in 256-byte chunks, or in chunks of random sizes. */
typedef enum FuzzSplit {
    FUZZ_SPLIT_BYTES = 0,
    FUZZ_SPLIT_CHUNKS,
    FUZZ_SPLIT_RANDOM,
    FUZZ_SPLIT_COUNT,
} FuzzSplit;

/** @brief Text being read in pieces. */
typedef struct FuzzChunks {
    const char *text;
    size_t length;
    size_t at;
    FuzzSplit split;
    uint32_t seed;
} FuzzChunks;

/** @brief A reader of @p length bytes of @p text, handed over as @p split says. */
void fuzz_chunks_reader(ApiCodecReader *reader, FuzzChunks *chunks, const char *text, size_t length, FuzzSplit split);

#endif
