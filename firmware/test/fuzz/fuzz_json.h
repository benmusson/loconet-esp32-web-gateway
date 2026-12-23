/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef FUZZ_JSON_H
#define FUZZ_JSON_H

#include <stdbool.h>

/** @brief Whether @p text is one JSON value as RFC 8259 defines it, in valid UTF-8, with nothing after it. */
bool fuzz_json_valid(const char *text);

#endif
