/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef API_CODEC_PRIVATE_H
#define API_CODEC_PRIVATE_H

#include "api_codec.h"

#define API_CODEC_PATH_SIZE 64

/** @brief ApiFlags keys are bits of a uint32_t. */
#define API_CODEC_FLAG_LIMIT 32

/** @brief How long a string compared with names, such as an enum's or an object's keys, may be. */
#define API_CODEC_NAME_SIZE 64

typedef struct ApiCodecDecoder {
    ApiCodecMode mode;
    ApiError *error;
    ApiCodecReader *reader;
    ApiCodecPack pack;
    char path[API_CODEC_PATH_SIZE];
    size_t length;
} ApiCodecDecoder;

/** @brief How a comma-separated list read with api_codec_reader_each() ended. */
typedef enum ApiCodecEach {
    API_CODEC_EACH_CLOSED = 0,
    API_CODEC_EACH_STOPPED,
    API_CODEC_EACH_UNCLOSED,
} ApiCodecEach;

/** @brief Read one item of a list; false to stop, with the reason recorded. */
typedef bool (*ApiCodecItem)(void *context);

/**
 * @brief Read the items of a list whose opening bracket has been read, up to and with @p close: none, or each with
 *        @p item, separated by commas.
 */
ApiCodecEach api_codec_reader_each(ApiCodecReader *reader, char close, ApiCodecItem item, void *context);

/** @brief The index of @p type's field called @p name, or its field_count when it has none. */
size_t api_codec_field_index(const ApiCodecType *type, const char *name);

/** @brief How reading one string went. */
typedef enum ApiCodecString {
    API_CODEC_STRING_OK = 0,
    API_CODEC_STRING_LONG,
    API_CODEC_STRING_BROKEN,
} ApiCodecString;

/** @brief Add .name to the path. Returns the length to restore with api_codec_leave(). */
size_t api_codec_enter(ApiCodecDecoder *decoder, const char *name);

/** @brief Add [index] to the path. */
size_t api_codec_enter_item(ApiCodecDecoder *decoder, size_t index);

void api_codec_leave(ApiCodecDecoder *decoder, size_t length);

/** @brief Record "path: problem" and return false. */
bool api_codec_reject(ApiCodecDecoder *decoder, const char *format, ...);

/** @brief Reject a value of the wrong type with @p problem, or the text as not JSON when no value starts here. */
bool api_codec_mismatch(ApiCodecDecoder *decoder, const char *problem);

/** @brief Mark the text broken and reject it as not JSON. */
bool api_codec_reject_syntax(ApiCodecDecoder *decoder);

/** @brief The next byte, or -1 at the end. */
int api_codec_reader_next(ApiCodecReader *reader);

/** @brief The next byte after any white space, left unread, or -1 at the end. */
int api_codec_reader_peek(ApiCodecReader *reader);

/** @brief Read @p wanted after any white space; false when something else comes. */
bool api_codec_reader_expect(ApiCodecReader *reader, char wanted);

/** @brief Read a literal word such as true; false when it isn't there. */
bool api_codec_reader_word(ApiCodecReader *reader, const char *word);

/**
 * @brief Read a string, its escapes undone, into @p out with its NUL, keeping count of its whole length in @p length
 *        even past what fits.
 */
ApiCodecString api_codec_reader_string(ApiCodecReader *reader, char *out, size_t size, size_t *length);

/** @brief Read a number; false when there isn't one. */
bool api_codec_reader_number(ApiCodecReader *reader, double *out);

/** @brief Read past the next whole value; false when it isn't valid JSON. */
bool api_codec_reader_skip(ApiCodecReader *reader);

/** @brief Copy the next whole value's text into @p out, a string without its quotes. */
bool api_codec_reader_take(ApiCodecReader *reader, char *out, size_t size);

/** @brief Read an object's key and its colon. */
ApiCodecString api_codec_reader_key(ApiCodecReader *reader, char *out, size_t size);

/** @brief Read a value of the field's kind into @p member, null aside. */
bool api_codec_read_value(ApiCodecDecoder *decoder, const ApiCodecField *field, void *member);

/** @brief Read an object of @p type into @p out. */
bool api_codec_read_object(ApiCodecDecoder *decoder, const ApiCodecType *type, void *out);

/** @brief Write a value of the field's kind from @p member. */
void api_codec_write_value(ApiCodecWriter *writer, const ApiCodecField *field, const void *member, ApiCodecPack pack);

/** @brief The `has_` flag of a field's value, or of one item of a nullable array. */
bool *api_codec_has(const ApiCodecField *field, void *out, size_t index);

/** @brief Whether a field's value, or one item of a nullable array, is there to encode. */
bool api_codec_has_value(const ApiCodecField *field, const void *value, size_t index);

/** @brief The smallest and largest values a member of @p size bytes holds. */
ApiCodecRange api_codec_integer_limits(ApiCodecKind kind, size_t size);

int64_t api_codec_read_integer(const void *member, ApiCodecKind kind, size_t size);

void api_codec_write_integer(void *member, size_t size, int64_t value);

/** @brief Read @p length decimal digits from @p digits. False when there are none or any isn't a digit. */
bool api_codec_read_digits(const char *digits, size_t length, int64_t *out);

/** @brief Whether @p value is a whole number a double holds exactly. */
bool api_codec_is_whole(double value);

#endif
