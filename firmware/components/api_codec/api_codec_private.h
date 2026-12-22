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

/** @brief The `has_` flag of a field's value, or of one item of a nullable array. */
bool *api_codec_has(const ApiCodecField *field, void *out, size_t index);

/** @brief Whether a field's value, or one item of a nullable array, is there to encode. */
bool api_codec_has_value(const ApiCodecField *field, const void *value, size_t index);

/** @brief Fill @p out with the type's defaults when lenient and they exist, else zeros. */
void api_codec_start(const ApiCodecType *type, void *out, ApiCodecMode mode);

/** @brief Fill an array item or a nullable value before it is decoded, as api_codec_start() does for a whole type. */
void api_codec_start_item(const ApiCodecField *field, void *item, ApiCodecMode mode);

/** @brief Reject an array with fewer than its least or more than its most items. */
bool api_codec_check_count(ApiCodecDecoder *decoder, const ApiCodecArray *array, size_t count);

/** @brief Decode item @p index of an array field from @p json. */
bool api_codec_decode_item(
    ApiCodecDecoder *decoder,
    const ApiCodecField *field,
    const cJSON *json,
    void *out,
    size_t index
);

/** @brief Decode a field that is there, an array or a single value. */
bool api_codec_decode_present(ApiCodecDecoder *decoder, const ApiCodecField *field, const cJSON *json, void *out);

/** @brief Settle a field that is missing: absent when optional, its default when lenient, else rejected. */
bool api_codec_decode_missing(ApiCodecDecoder *decoder, const ApiCodecField *field, void *out);

/** @brief The JSON of a field's value, or of one item of an array field. */
cJSON *api_codec_encode_item(const ApiCodecField *field, const void *value, size_t index);

/** @brief The smallest and largest values a member of @p size bytes holds. */
ApiCodecRange api_codec_integer_limits(ApiCodecKind kind, size_t size);

int64_t api_codec_read_integer(const void *member, ApiCodecKind kind, size_t size);

void api_codec_write_integer(void *member, size_t size, int64_t value);

/** @brief Read @p length decimal digits from @p digits. False when there are none or any isn't a digit. */
bool api_codec_read_digits(const char *digits, size_t length, int64_t *out);

/** @brief Whether @p value is a whole number a double holds exactly. */
bool api_codec_is_whole(double value);

#endif
