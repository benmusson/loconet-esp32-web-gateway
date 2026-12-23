/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef FUZZ_H
#define FUZZ_H

#include <stddef.h>
#include <stdint.h>

/** @brief One fuzz target: takes any bytes and aborts when an invariant breaks. */
typedef void (*FuzzTarget)(const uint8_t *data, size_t size);

/** @brief Request bodies through each generated codec, split into chunks three ways, encoded back and read again. */
void fuzz_bodies(const uint8_t *data, size_t size);

/** @brief NVS contents read by the settings stores: head and parts, or the single string or blob older firmware kept.
 */
void fuzz_store(const uint8_t *data, size_t size);

/** @brief Saved settings text read by version through each saved form. */
void fuzz_saved(const uint8_t *data, size_t size);

/** @brief Path lookups in replies from a WLED board or the weather service. */
void fuzz_find(const uint8_t *data, size_t size);

/** @brief Stop the run, naming what broke, so the fuzzer keeps the input. */
#define FUZZ_REQUIRE(condition) fuzz_require((condition), #condition, __FILE__, __LINE__)

void fuzz_require(int passed, const char *expression, const char *file, int line);

#endif
