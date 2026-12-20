/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <string.h>

#include "api_codec.h"

#define API_CODEC_DIGITS_MAX 18

static bool api_codec_segment_integer(const char *const start, const char *const end, int64_t *const out) {
    const size_t length = (size_t)(end - start);
    if (length == 0 || length > API_CODEC_DIGITS_MAX) return false;
    int64_t value = 0;
    for (const char *digit = start; digit < end; digit++) {
        if (*digit < '0' || *digit > '9') return false;
        value = value * 10 + (*digit - '0');
    }
    *out = value;
    return true;
}

bool api_codec_path_integer(
    const char *const uri,
    const char *const name,
    const int64_t minimum,
    const int64_t maximum,
    int64_t *const out,
    ApiError *const error
) {
    const char *const end = uri + strcspn(uri, "?#");
    const char *start = end;
    while (start > uri && start[-1] != '/') start--;
    int64_t value;
    if (!api_codec_segment_integer(start, end, &value)) {
        snprintf(error->message, sizeof(error->message), "%s: must be an integer", name);
        return false;
    }
    if (value < minimum) {
        snprintf(error->message, sizeof(error->message), "%s: must be at least %lld", name, (long long)minimum);
        return false;
    }
    if (value > maximum) {
        snprintf(error->message, sizeof(error->message), "%s: must be at most %lld", name, (long long)maximum);
        return false;
    }
    *out = value;
    return true;
}
