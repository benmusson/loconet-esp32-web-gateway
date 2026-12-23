/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "fuzz_json.h"

#include <stddef.h>
#include <string.h>

#define FUZZ_JSON_DEEPEST 64

typedef struct FuzzJson {
    const unsigned char *at;
} FuzzJson;

static bool fuzz_json_value(FuzzJson *json, int depth);

static void fuzz_json_space(FuzzJson *const json) {
    while (*json->at == ' ' || *json->at == '\t' || *json->at == '\n' || *json->at == '\r') json->at++;
}

static bool fuzz_json_take(FuzzJson *const json, const char wanted) {
    fuzz_json_space(json);
    if (*json->at != (unsigned char)wanted) return false;
    json->at++;
    return true;
}

static size_t fuzz_json_utf8(const unsigned char *const at) {
    if (at[0] < 0x80) return 1;
    const size_t length = at[0] >= 0xF0 ? 4 : at[0] >= 0xE0 ? 3 : at[0] >= 0xC2 ? 2 : 0;
    if (length == 0 || at[0] > 0xF4) return 0;
    for (size_t i = 1; i < length; i++) {
        if ((at[i] & 0xC0) != 0x80) return 0;
    }
    const bool overlong = (at[0] == 0xE0 && at[1] < 0xA0) || (at[0] == 0xF0 && at[1] < 0x90);
    const bool surrogate = at[0] == 0xED && at[1] >= 0xA0;
    const bool beyond = at[0] == 0xF4 && at[1] >= 0x90;
    return overlong || surrogate || beyond ? 0 : length;
}

static bool fuzz_json_escape(FuzzJson *const json) {
    const unsigned char each = *json->at++;
    if (each != 'u') return each != '\0' && strchr("\"\\/bfnrt", each) != NULL;
    for (int i = 0; i < 4; i++) {
        const unsigned char digit = *json->at++;
        if (!((digit >= '0' && digit <= '9') || (digit >= 'a' && digit <= 'f') || (digit >= 'A' && digit <= 'F'))) {
            return false;
        }
    }
    return true;
}

static bool fuzz_json_string(FuzzJson *const json) {
    if (!fuzz_json_take(json, '"')) return false;
    for (;;) {
        const unsigned char each = *json->at;
        if (each == '"') {
            json->at++;
            return true;
        }
        if (each < 0x20) return false;
        if (each == '\\') {
            json->at++;
            if (!fuzz_json_escape(json)) return false;
            continue;
        }
        const size_t length = fuzz_json_utf8(json->at);
        if (length == 0) return false;
        json->at += length;
    }
}

static bool fuzz_json_digits(FuzzJson *const json) {
    if (*json->at < '0' || *json->at > '9') return false;
    while (*json->at >= '0' && *json->at <= '9') json->at++;
    return true;
}

static bool fuzz_json_number(FuzzJson *const json) {
    if (*json->at == '-') json->at++;
    if (*json->at == '0') {
        json->at++;
    } else if (!fuzz_json_digits(json)) {
        return false;
    }
    if (*json->at == '.') {
        json->at++;
        if (!fuzz_json_digits(json)) return false;
    }
    if (*json->at == 'e' || *json->at == 'E') {
        json->at++;
        if (*json->at == '+' || *json->at == '-') json->at++;
        if (!fuzz_json_digits(json)) return false;
    }
    return true;
}

static bool fuzz_json_word(FuzzJson *const json, const char *const word) {
    const size_t length = strlen(word);
    if (strncmp((const char *)json->at, word, length) != 0) return false;
    json->at += length;
    return true;
}

static bool fuzz_json_members(FuzzJson *const json, const int depth, const bool object) {
    const char close = object ? '}' : ']';
    if (fuzz_json_take(json, close)) return true;
    do {
        if (object && (!fuzz_json_string(json) || !fuzz_json_take(json, ':'))) return false;
        if (!fuzz_json_value(json, depth + 1)) return false;
    } while (fuzz_json_take(json, ','));
    return fuzz_json_take(json, close);
}

static bool fuzz_json_value(FuzzJson *const json, const int depth) {
    if (depth > FUZZ_JSON_DEEPEST) return false;
    fuzz_json_space(json);
    switch (*json->at) {
    case '{':
        json->at++;
        return fuzz_json_members(json, depth, true);
    case '[':
        json->at++;
        return fuzz_json_members(json, depth, false);
    case '"':
        return fuzz_json_string(json);
    case 't':
        return fuzz_json_word(json, "true");
    case 'f':
        return fuzz_json_word(json, "false");
    case 'n':
        return fuzz_json_word(json, "null");
    default:
        return fuzz_json_number(json);
    }
}

bool fuzz_json_valid(const char *const text) {
    FuzzJson json = {.at = (const unsigned char *)text};
    if (!fuzz_json_value(&json, 0)) return false;
    fuzz_json_space(&json);
    return *json.at == '\0';
}
