/* SPDX-License-Identifier: GPL-3.0-or-later */

/**
 * @file api_codec.h
 * @brief JSON encoding and decoding of C structs, driven by the field tables api-tools generates from an API's
 *        TypeBox schemas. Both stream: JSON comes in and goes out a chunk at a time, so neither a whole text nor a
 *        tree of it is ever held. Decoding checks every rule the schema states and reports the first value that
 *        breaks one.
 */

#ifndef API_CODEC_H
#define API_CODEC_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "perf_counters.h"

#ifdef __cplusplus
extern "C" {
#endif

#define API_ERROR_SIZE 128

/** @brief How many bytes a reader takes from its source at a time. */
#define API_CODEC_READ_CHUNK 256

/** @brief How many bytes a writer gathers before handing them on. */
#define API_CODEC_WRITE_CHUNK 512

/** @brief The offset and size of a struct member, for an ApiCodecField. */
#define API_CODEC_MEMBER(type, member) .offset = offsetof(type, member), .size = sizeof(((type *)0)->member)

/** @brief The offset of an array member and the size of one of its items, for an ApiCodecField. */
#define API_CODEC_ITEMS(type, member) .offset = offsetof(type, member), .size = sizeof(((type *)0)->member[0])

/** @brief The field may be missing; its `has_` flag says whether it was there. */
#define API_CODEC_OPTIONAL 0x01u

/** @brief The field may be null; its `has_` flag says whether it holds a value. Per item for an array. */
#define API_CODEC_NULLABLE 0x02u

/** @brief The field has a default, which lenient decoding keeps when the field is missing. */
#define API_CODEC_DEFAULTED 0x04u

/** @brief Why a value was rejected: where it is and the rule it broke, such as "zones[2].name: is required". */
typedef struct ApiError {
    char message[API_ERROR_SIZE];
} ApiError;

/**
 * @brief Strict decoding needs every required field. Lenient decoding, for stored data written by an older
 *        version, keeps the default of a missing field that has one.
 */
typedef enum ApiCodecMode {
    API_CODEC_STRICT = 0,
    API_CODEC_LENIENT,
} ApiCodecMode;

typedef enum ApiCodecKind {
    API_CODEC_BOOL = 0,
    API_CODEC_SIGNED,
    API_CODEC_UNSIGNED,
    /** @brief A char array. */
    API_CODEC_TEXT,
    /** @brief A `const char *` the caller keeps alive while encoding. Encode only. */
    API_CODEC_TEXT_POINTER,
    API_CODEC_ENUM,
    API_CODEC_OBJECT,
    /** @brief A fixed string, such as an event's type. It has no member. */
    API_CODEC_LITERAL,
    /** @brief The value true. It has no member, only a `has_` flag. */
    API_CODEC_TRUE,
    /** @brief An ApiFlags member. */
    API_CODEC_FLAGS,
    /** @brief An ApiJson member. Encode only. */
    API_CODEC_JSON,
    /** @brief A member written by the field's own function, such as a list. Encode only. */
    API_CODEC_CUSTOM,
} ApiCodecKind;

/** @brief The bounds of an integer, or of the keys of ApiFlags. */
typedef struct ApiCodecRange {
    int64_t minimum;
    int64_t maximum;
} ApiCodecRange;

typedef struct ApiCodecEnum {
    const char *const *names;
    size_t count;
} ApiCodecEnum;

/** @brief A string pattern the schema uses, checked in C. */
typedef struct ApiCodecPattern {
    bool (*matches)(const char *text);
    /** @brief Completes "must be ", such as "a time as HH:MM". */
    const char *description;
} ApiCodecPattern;

/** @brief The rules of a string. Its longest length is the size of its char array less one. */
typedef struct ApiCodecText {
    size_t min_length;
    const ApiCodecPattern *pattern;
} ApiCodecText;

/** @brief An array member. A counted one has a `_count` member of type size_t; any other always has max_items. */
typedef struct ApiCodecArray {
    size_t min_items;
    size_t max_items;
    bool counted;
    size_t count_offset;
} ApiCodecArray;

/** @brief JSON text going out a chunk at a time, and how much has gone. */
typedef struct ApiCodecWriter ApiCodecWriter;

/** @brief Write @p value as JSON; false when the writer failed. */
typedef bool (*ApiCodecWrite)(const void *value, ApiCodecWriter *writer);

/** @brief Fill @p buffer with up to @p size bytes; 0 at the end. */
typedef size_t (*ApiCodecRead)(void *context, char *buffer, size_t size);

/** @brief Hand on @p length bytes of text; false when they can't be taken. */
typedef bool (*ApiCodecFlush)(void *context, const char *text, size_t length);

/** @brief A JSON value written while encoding, for a free-form schema. A NULL @c write gives an empty object. */
typedef struct ApiJson {
    ApiCodecWrite write;
    const void *context;
} ApiJson;

/** @brief Booleans keyed by small numbers, such as {"0": true, "28": false}. Bit n is key n. */
typedef struct ApiFlags {
    /** @brief The keys present. */
    uint32_t mask;
    /** @brief Their values. */
    uint32_t values;
} ApiFlags;

typedef struct ApiCodecType ApiCodecType;

/** @brief One property of an object and the member that holds it. Offsets and sizes fit structs up to 64 KB. */
typedef struct ApiCodecField {
    const char *name;
    /** @brief NULL unless the field is an array. */
    const ApiCodecArray *array;
    /** @brief The rule for the field's kind; NULL for an integer bounded only by its type. */
    union {
        const ApiCodecRange *range;
        const ApiCodecText *text;
        const ApiCodecEnum *enumeration;
        const ApiCodecType *type;
        const char *literal;
        ApiCodecWrite write;
    } rule;
    uint16_t offset;
    /** @brief The member's size, or one item's for an array. */
    uint16_t size;
    /** @brief The `bool has_` member of an optional or nullable field; an array of them for nullable items. */
    uint16_t has_offset;
    /** @brief An ApiCodecKind. */
    uint8_t kind;
    uint8_t flags;
} ApiCodecField;

/** @brief An object: its fields, the size of its struct and the defaults lenient decoding starts from. */
struct ApiCodecType {
    const ApiCodecField *fields;
    size_t field_count;
    size_t size;
    /** @brief NULL when no field has a default. */
    const void *defaults;
};

/** @brief The names of an object's fields in the order a packed form keeps their values in an array. */
typedef struct ApiCodecOrder {
    const char *const *names;
    size_t count;
} ApiCodecOrder;

/** @brief A type a packed form keeps as an array of its values, and the order of them. */
typedef struct ApiCodecPacked {
    const ApiCodecType *type;
    ApiCodecOrder order;
} ApiCodecPacked;

/**
 * @brief Which objects a packed form keeps as arrays of their values, to save room: the order of @p type's values,
 *        or NULL to keep it an object.
 */
typedef const ApiCodecOrder *(*ApiCodecPack)(const ApiCodecType *type);

/** @brief JSON text coming in from a source a chunk at a time. */
typedef struct ApiCodecReader {
    ApiCodecRead read;
    void *context;
    char chunk[API_CODEC_READ_CHUNK];
    size_t length;
    size_t at;
    bool ended;
    /** @brief Set when the text isn't valid JSON. */
    bool broken;
} ApiCodecReader;

struct ApiCodecWriter {
    ApiCodecFlush flush;
    void *context;
    char chunk[API_CODEC_WRITE_CHUNK];
    size_t length;
    size_t total;
    bool failed;
};

/** @brief An object being written member by member. */
typedef struct ApiCodecObject {
    ApiCodecWriter *writer;
    bool first;
} ApiCodecObject;

/** @brief A reader of @p read and @p context. */
void api_codec_reader_init(ApiCodecReader *reader, ApiCodecRead read, void *context);

/** @brief A reader of NUL-terminated @p text, which the caller keeps alive and which moves on as it is read. */
void api_codec_reader_text(ApiCodecReader *reader, const char **text);

/** @brief A writer to @p flush and @p context; a NULL @p flush only counts. */
void api_codec_writer_init(ApiCodecWriter *writer, ApiCodecFlush flush, void *context);

/** @brief Write @p length bytes of @p text as they are. */
void api_codec_write_raw(ApiCodecWriter *writer, const char *text, size_t length);

/** @brief Write NUL-terminated @p text as it is. */
void api_codec_write_text(ApiCodecWriter *writer, const char *text);

/** @brief Write @p text as a JSON string, escaped. */
void api_codec_write_string(ApiCodecWriter *writer, const char *text);

/** @brief Write a whole number as JSON prints it. */
void api_codec_write_number(ApiCodecWriter *writer, int64_t value);

/** @brief Write true or false. */
void api_codec_write_bool(ApiCodecWriter *writer, bool value);

/** @brief Hand on what is gathered. False when anything written failed. */
bool api_codec_writer_end(ApiCodecWriter *writer);

/** @brief Start writing an object. */
ApiCodecObject api_codec_object_begin(ApiCodecWriter *writer);

/** @brief Write the key of the object's next member; its value follows. */
void api_codec_object_key(ApiCodecObject *object, const char *name);

/** @brief Write a member holding a whole number. */
void api_codec_object_number(ApiCodecObject *object, const char *name, int64_t value);

/** @brief Write a member holding true or false. */
void api_codec_object_bool(ApiCodecObject *object, const char *name, bool value);

/** @brief Finish writing an object. */
void api_codec_object_end(ApiCodecObject *object);

/**
 * @brief Write @p value, a struct described by @p type, as unformatted JSON.
 * @param pack Which objects to write packed; NULL for none.
 */
bool api_codec_write(const ApiCodecType *type, const void *value, ApiCodecWriter *writer, ApiCodecPack pack);

/** @brief Write the value of one @p field, held at @p member, as api_codec_write() writes it inside its object. */
void api_codec_write_value(ApiCodecWriter *writer, const ApiCodecField *field, const void *member, ApiCodecPack pack);

/** @brief Write the members of @p value as api_codec_write() does, without the braces round them. */
bool api_codec_write_members(const ApiCodecType *type, const void *value, ApiCodecWriter *writer, ApiCodecPack pack);

/** @brief What @p write writes, as one exactly sized text. The caller frees it; NULL when out of memory. */
char *api_codec_print(ApiCodecWrite write, const void *value);

/** @brief A struct and its type, to write with api_codec_write_typed() wherever an ApiCodecWrite is wanted. */
typedef struct ApiCodecTyped {
    const ApiCodecType *type;
    const void *value;
} ApiCodecTyped;

/** @brief Write an ApiCodecTyped, as api_codec_write() does. */
bool api_codec_write_typed(const void *typed, ApiCodecWriter *writer);

/** @brief How writing to a flush went. */
typedef enum ApiCodecStreamed {
    API_CODEC_STREAMED = 0,
    API_CODEC_STREAM_NO_MEMORY,
    API_CODEC_STREAM_FAILED,
} ApiCodecStreamed;

/**
 * @brief Write what @p write writes to @p flush a chunk at a time, with a writer on the heap counted against @p tag.
 * @param total Receives how many bytes went, or may be NULL.
 */
ApiCodecStreamed api_codec_stream(
    ApiCodecWrite write,
    const void *value,
    ApiCodecFlush flush,
    void *context,
    PerfTag tag,
    size_t *total
);

/** @brief How many bytes @p write writes, counted without keeping them. False when writing fails or out of memory. */
bool api_codec_measure(ApiCodecWrite write, const void *value, PerfTag tag, size_t *length);

/** @brief Write what @p write writes into @p out, which holds exactly @p size bytes, as api_codec_measure() counted. */
bool api_codec_fill(ApiCodecWrite write, const void *value, PerfTag tag, char *out, size_t size);

/**
 * @brief Decode the JSON object @p reader gives into @p out, a struct described by @p type, checking every rule.
 * @param mode Strict starts from zeros; lenient starts from the type's defaults and keeps those of missing fields.
 * @param error Receives the first problem found.
 * @param pack Which objects may come packed; NULL for none.
 * @return false when the JSON breaks a rule or isn't valid. @p out is then incomplete.
 */
bool api_codec_read(
    const ApiCodecType *type,
    ApiCodecReader *reader,
    void *out,
    ApiCodecMode mode,
    ApiError *error,
    ApiCodecPack pack
);

/** @brief Decode NUL-terminated JSON @p text as api_codec_read() does. */
bool api_codec_read_text(const ApiCodecType *type, const char *text, void *out, ApiCodecMode mode, ApiError *error);

/** @brief A form settings are saved in: their type, the newest version and which objects it packs. */
typedef struct ApiCodecSaved {
    const ApiCodecType *type;
    int version;
    ApiCodecPack pack;
    /** @brief What stops read settings being used, beyond the schema's rules, or NULL; may be NULL itself. */
    const char *(*problem)(const void *value);
} ApiCodecSaved;

/** @brief Whether @p value, settings of @p saved's form, can be used; @p error says why not. */
bool api_codec_saved_check(const ApiCodecSaved *saved, const void *value, ApiError *error);

/**
 * @brief Read settings saved by this or an older version from @p reader, a missing value taking its default.
 * @param version The version they were saved by, from 1.
 */
bool api_codec_read_saved(const ApiCodecSaved *saved, ApiCodecReader *reader, int version, void *out, ApiError *error);

/** @brief Read settings saved as one text, their version in the text; 1 when it has none. */
bool api_codec_parse_saved(const ApiCodecSaved *saved, const char *text, void *out, ApiError *error);

/** @brief Write settings in their saved form: their members, then their version. */
bool api_codec_write_saved(const ApiCodecSaved *saved, const void *value, ApiCodecWriter *writer);

/** @brief Settings and their saved form, to write with api_codec_write_saved_value() wherever an ApiCodecWrite is
 * wanted. */
typedef struct ApiCodecSavedValue {
    const ApiCodecSaved *saved;
    const void *value;
} ApiCodecSavedValue;

/** @brief Write an ApiCodecSavedValue, as api_codec_write_saved() does. */
bool api_codec_write_saved_value(const void *pair, ApiCodecWriter *writer);

/** @brief Settings in their saved form as one exactly sized text. The caller frees it; NULL when out of memory. */
char *api_codec_print_saved(const ApiCodecSaved *saved, const void *value);

/**
 * @brief Copy the text of the value at @p path in the JSON @p text, such as "leds.count" or "hourly.cloud_cover.5",
 *        a number segment picking an array item, skipping every other value without keeping it. A string comes
 *        without its quotes and with its escapes as they are. False when there is none or it doesn't fit in @p out.
 */
bool api_codec_find(const char *text, const char *path, char *out, size_t size);

/** @brief The whole number at @p path in the JSON @p text, as api_codec_find() finds it. False when there is none. */
bool api_codec_find_integer(const char *text, const char *path, int64_t *out);

/** @brief Called with each string of a JSON array, decoded. */
typedef void (*ApiCodecEachString)(void *context, const char *item);

/**
 * @brief Hand @p each every string of the JSON array @p text in turn, decoded into @p buffer and cut to fit it, escapes
 *        such as \uXXXX turned into UTF-8. False when @p text isn't an array of strings.
 */
bool api_codec_each_string(const char *text, char *buffer, size_t size, ApiCodecEachString each, void *context);

/**
 * @brief Read the integer in the last segment of a request path, such as 12 in /api/slots/12?x=1.
 * @param name The parameter's name, for the error.
 */
bool api_codec_path_integer(
    const char *uri,
    const char *name,
    int64_t minimum,
    int64_t maximum,
    int64_t *out,
    ApiError *error
);

/** @brief Local time as HH:MM, 00:00 to 23:59. */
extern const ApiCodecPattern api_codec_clock_time;

/** @brief A hostname label: lowercase letters, digits and -, not starting with -. */
extern const ApiCodecPattern api_codec_hostname;

/** @brief A server's name or address: letters, digits, . and -. */
extern const ApiCodecPattern api_codec_server_name;

/** @brief A device's name or address with an optional port: letters, digits, ., : and -, or nothing. */
extern const ApiCodecPattern api_codec_device_address;

#ifdef __cplusplus
}
#endif

#endif
