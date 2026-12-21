/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_CODEC_PRIVATE_H
#define API_CODEC_PRIVATE_H

#include "api_codec.h"

#define API_CODEC_PATH_SIZE 64

/** @brief ApiFlags keys are bits of a uint32_t. */
#define API_CODEC_FLAG_LIMIT 32

typedef struct ApiCodecDecoder {
    ApiCodecMode mode;
    ApiError *error;
    char path[API_CODEC_PATH_SIZE];
    size_t length;
} ApiCodecDecoder;

/** @brief Add .name to the path. Returns the length to restore with api_codec_leave(). */
size_t api_codec_enter(ApiCodecDecoder *decoder, const char *name);

/** @brief Add [index] to the path. */
size_t api_codec_enter_item(ApiCodecDecoder *decoder, size_t index);

void api_codec_leave(ApiCodecDecoder *decoder, size_t length);

/** @brief Record "path: problem" and return false. */
bool api_codec_reject(ApiCodecDecoder *decoder, const char *format, ...);

bool api_codec_decode_object(ApiCodecDecoder *decoder, const ApiCodecType *type, const cJSON *json, void *out);

/** @brief Decode one value of the field's kind into @p member. */
bool api_codec_decode_value(ApiCodecDecoder *decoder, const ApiCodecField *field, const cJSON *json, void *member);

/** @brief The smallest and largest values a member of @p size bytes holds. */
ApiCodecRange api_codec_integer_limits(ApiCodecKind kind, size_t size);

int64_t api_codec_read_integer(const void *member, ApiCodecKind kind, size_t size);

void api_codec_write_integer(void *member, size_t size, int64_t value);

/** @brief Read @p length decimal digits from @p digits. False when there are none or any isn't a digit. */
bool api_codec_read_digits(const char *digits, size_t length, int64_t *out);

/** @brief Whether @p value is a whole number a double holds exactly. */
bool api_codec_is_whole(double value);

#endif
