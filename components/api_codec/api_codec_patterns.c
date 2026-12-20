/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_codec.h"

#define API_CODEC_CLOCK_LENGTH 5
#define API_CODEC_HOSTNAME_MAX 32

static bool api_codec_is_digit(const char character) {
    return character >= '0' && character <= '9';
}

static bool api_codec_is_hostname_character(const char character) {
    return api_codec_is_digit(character) || (character >= 'a' && character <= 'z') || character == '-';
}

static bool api_codec_matches_clock_time(const char *const text) {
    if (strlen(text) != API_CODEC_CLOCK_LENGTH || text[2] != ':') return false;
    const bool digits = api_codec_is_digit(text[0])
                     && api_codec_is_digit(text[1])
                     && api_codec_is_digit(text[3])
                     && api_codec_is_digit(text[4]);
    const int hours = (text[0] - '0') * 10 + (text[1] - '0');
    return digits && hours < 24 && text[3] <= '5';
}

static bool api_codec_matches_hostname(const char *const text) {
    const size_t length = strlen(text);
    if (length == 0 || length > API_CODEC_HOSTNAME_MAX || text[0] == '-') return false;
    for (size_t i = 0; i < length; i++) {
        if (!api_codec_is_hostname_character(text[i])) return false;
    }
    return true;
}

const ApiCodecPattern api_codec_clock_time = {
    .matches = api_codec_matches_clock_time,
    .description = "a time as HH:MM",
};

const ApiCodecPattern api_codec_hostname = {
    .matches = api_codec_matches_hostname,
    .description = "lowercase letters, digits and -, not starting with -",
};
