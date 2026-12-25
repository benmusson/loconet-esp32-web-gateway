/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef CODEC_PRINT_H
#define CODEC_PRINT_H

#include "api_codec.h"

/** @brief What @p write writes, as one exactly sized text on the heap. The caller frees it; NULL when out of memory. */
char *api_codec_print(ApiCodecWrite write, const void *value);

/** @brief Settings in their saved form, as api_codec_print() gives text. */
char *api_codec_print_saved(const ApiCodecSaved *saved, const void *value);

#endif
