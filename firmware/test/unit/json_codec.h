/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_JSON_CODEC_H
#define GATEWAY_JSON_CODEC_H

#include "api_codec.h"
#include "cJSON.h"

/** @brief What the codec writes for @p value, a struct of @p type, parsed by cJSON to look into. The caller frees it.
 */
cJSON *json_of(const ApiCodecType *type, const void *value);

/** @brief What @p write writes for @p value, parsed by cJSON to look into. The caller frees it. */
cJSON *json_written(ApiCodecWrite write, const void *value);

/** @brief Decode @p json, printed by cJSON, as the codec reads a request or saved settings. */
bool json_into(const ApiCodecType *type, const cJSON *json, void *out, ApiCodecMode mode, ApiError *error);

#endif
