/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef FUZZ_FORMS_H
#define FUZZ_FORMS_H

#include <stdbool.h>
#include <stdint.h>

#include "api_codec.h"

/** @brief A saved settings form and the check its store makes before using what it read. */
typedef struct FuzzForm {
    const char *name;
    const ApiCodecSaved *saved;
    bool (*check)(const void *value, ApiError *error);
} FuzzForm;

/** @brief The train, lights or village form, picked by @p choice. */
const FuzzForm *fuzz_form(uint8_t choice);

#endif
