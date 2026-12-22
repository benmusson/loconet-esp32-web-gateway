/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file api_codec_stream.h
 * @brief Decoding and encoding as JSON streams by, holding only one array item or value as JSON at a time, so a
 *        large struct never becomes a JSON tree or a whole text in memory.
 */

#ifndef API_CODEC_STREAM_H
#define API_CODEC_STREAM_H

#include <stdbool.h>
#include <stddef.h>

#include "api_codec.h"

#ifdef __cplusplus
extern "C" {
#endif

/** @brief How many bytes a reader takes from its source at a time. */
#define API_CODEC_READ_CHUNK 256

/** @brief How many bytes a writer gathers before handing them on. */
#define API_CODEC_WRITE_CHUNK 512

/** @brief Fill @p buffer with up to @p size bytes; 0 at the end. */
typedef size_t (*ApiCodecRead)(void *context, char *buffer, size_t size);

/** @brief Hand on @p length bytes of text; false when they can't be taken. */
typedef bool (*ApiCodecFlush)(void *context, const char *text, size_t length);

/**
 * @brief A change to each array item between its JSON and its type's own form, such as a saved form that keeps an
 *        object's values in an array. Returns the item to use, which may be @p item itself.
 */
typedef cJSON *(*ApiCodecItemHook)(const ApiCodecField *field, cJSON *item);

/** @brief JSON text coming in from a source a chunk at a time. */
typedef struct ApiCodecReader {
    ApiCodecRead read;
    void *context;
    char chunk[API_CODEC_READ_CHUNK];
    size_t length;
    size_t at;
    bool ended;
} ApiCodecReader;

/** @brief JSON text going out a chunk at a time, and how much has gone. */
typedef struct ApiCodecWriter {
    ApiCodecFlush flush;
    void *context;
    char chunk[API_CODEC_WRITE_CHUNK];
    size_t length;
    size_t total;
    bool failed;
} ApiCodecWriter;

/** @brief A reader of @p read and @p context. */
void api_codec_reader_init(ApiCodecReader *reader, ApiCodecRead read, void *context);

/** @brief A reader of NUL-terminated @p text, which the caller keeps alive. */
void api_codec_reader_text(ApiCodecReader *reader, const char **text);

/** @brief A writer to @p flush and @p context; a NULL @p flush only counts. */
void api_codec_writer_init(ApiCodecWriter *writer, ApiCodecFlush flush, void *context);

/** @brief Write @p length bytes of @p text as they are. */
void api_codec_write_raw(ApiCodecWriter *writer, const char *text, size_t length);

/** @brief Write NUL-terminated @p text as it is. */
void api_codec_write_text(ApiCodecWriter *writer, const char *text);

/** @brief Hand on what is gathered. False when anything written failed. */
bool api_codec_writer_end(ApiCodecWriter *writer);

/**
 * @brief Write @p value, a struct described by @p type, as unformatted JSON, the same as api_codec_encode() prints.
 * @param hook Changes each array item before it is written; NULL for none.
 */
bool api_codec_write(const ApiCodecType *type, const void *value, ApiCodecWriter *writer, ApiCodecItemHook hook);

/** @brief Write the members of @p value as api_codec_write() does, without the braces round them. */
bool api_codec_write_members(
    const ApiCodecType *type,
    const void *value,
    ApiCodecWriter *writer,
    ApiCodecItemHook hook
);

/**
 * @brief Decode the JSON object @p reader gives into @p out, checking every rule as api_codec_decode() does.
 * @param hook Changes each array item before it is decoded; NULL for none.
 */
bool api_codec_read(
    const ApiCodecType *type,
    ApiCodecReader *reader,
    void *out,
    ApiCodecMode mode,
    ApiError *error,
    ApiCodecItemHook hook
);

/**
 * @brief The top-level number named @p name in the JSON object @p text, skipping every other value without keeping
 *        it; false when there is none.
 */
bool api_codec_find_number(const char *text, const char *name, double *out);

#ifdef __cplusplus
}
#endif

#endif
