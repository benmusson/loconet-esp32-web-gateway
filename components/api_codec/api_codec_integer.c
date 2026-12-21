/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "api_codec_private.h"

#define API_CODEC_WHOLE_LIMIT 9007199254740992.0

ApiCodecRange api_codec_integer_limits(const ApiCodecKind kind, const size_t size) {
    const bool is_signed = kind != API_CODEC_UNSIGNED;
    switch (size) {
    case sizeof(int8_t):
        return is_signed ? (ApiCodecRange){.minimum = INT8_MIN, .maximum = INT8_MAX}
                         : (ApiCodecRange){.minimum = 0, .maximum = UINT8_MAX};
    case sizeof(int16_t):
        return is_signed ? (ApiCodecRange){.minimum = INT16_MIN, .maximum = INT16_MAX}
                         : (ApiCodecRange){.minimum = 0, .maximum = UINT16_MAX};
    case sizeof(int32_t):
        return is_signed ? (ApiCodecRange){.minimum = INT32_MIN, .maximum = INT32_MAX}
                         : (ApiCodecRange){.minimum = 0, .maximum = UINT32_MAX};
    default:
        return is_signed ? (ApiCodecRange){.minimum = INT64_MIN, .maximum = INT64_MAX}
                         : (ApiCodecRange){.minimum = 0, .maximum = INT64_MAX};
    }
}

int64_t api_codec_read_integer(const void *const member, const ApiCodecKind kind, const size_t size) {
    const bool is_signed = kind != API_CODEC_UNSIGNED;
    switch (size) {
    case sizeof(int8_t): {
        int8_t value;
        memcpy(&value, member, size);
        return is_signed ? (int64_t)value : (int64_t)(uint8_t)value;
    }
    case sizeof(int16_t): {
        int16_t value;
        memcpy(&value, member, size);
        return is_signed ? (int64_t)value : (int64_t)(uint16_t)value;
    }
    case sizeof(int32_t): {
        int32_t value;
        memcpy(&value, member, size);
        return is_signed ? (int64_t)value : (int64_t)(uint32_t)value;
    }
    default: {
        int64_t value;
        memcpy(&value, member, sizeof(value));
        return value;
    }
    }
}

void api_codec_write_integer(void *const member, const size_t size, const int64_t value) {
    switch (size) {
    case sizeof(int8_t): {
        const uint8_t narrow = (uint8_t)value;
        memcpy(member, &narrow, size);
        break;
    }
    case sizeof(int16_t): {
        const uint16_t narrow = (uint16_t)value;
        memcpy(member, &narrow, size);
        break;
    }
    case sizeof(int32_t): {
        const uint32_t narrow = (uint32_t)value;
        memcpy(member, &narrow, size);
        break;
    }
    default:
        memcpy(member, &value, sizeof(value));
        break;
    }
}

bool api_codec_read_digits(const char *const digits, const size_t length, int64_t *const out) {
    if (length == 0) return false;
    int64_t value = 0;
    for (size_t i = 0; i < length; i++) {
        if (digits[i] < '0' || digits[i] > '9') return false;
        value = value * 10 + (digits[i] - '0');
    }
    *out = value;
    return true;
}

bool api_codec_is_whole(const double value) {
    if (!(value >= -API_CODEC_WHOLE_LIMIT && value <= API_CODEC_WHOLE_LIMIT)) return false;
    return (double)(int64_t)value == value;
}
