/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_CODEC_READER_H
#define API_CODEC_READER_H

#include "api_codec_stream.h"

/** @brief How taking one value's text went. */
typedef enum ApiCodecTake {
    API_CODEC_TAKE_OK = 0,
    API_CODEC_TAKE_LONG,
    API_CODEC_TAKE_BROKEN,
} ApiCodecTake;

/** @brief The next byte, or -1 at the end. */
int api_codec_reader_next(ApiCodecReader *reader);

/** @brief The next byte after any white space, left unread, or -1 at the end. */
int api_codec_reader_peek(ApiCodecReader *reader);

/** @brief Read @p wanted after any white space; false when something else comes. */
bool api_codec_reader_expect(ApiCodecReader *reader, char wanted);

/** @brief Copy the next whole value's text into @p out, NUL-terminated. */
ApiCodecTake api_codec_reader_take(ApiCodecReader *reader, char *out, size_t size);

/** @brief Read past the next whole value. */
bool api_codec_reader_skip(ApiCodecReader *reader);

/** @brief Read an object's key and its colon; the key is empty when it doesn't fit in @p out. */
bool api_codec_reader_key(ApiCodecReader *reader, char *out, size_t size);

#endif
