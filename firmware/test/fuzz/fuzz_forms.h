/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef FUZZ_FORMS_H
#define FUZZ_FORMS_H

#include <stdbool.h>
#include <stdint.h>

#include "api_codec.h"

/** @brief A saved settings form, with the check its store makes before using what it read, and the store's name. */
typedef struct FuzzForm {
    const char *name;
    const ApiCodecSaved *saved;
} FuzzForm;

/** @brief The train, lights or village form, picked by @p choice. */
const FuzzForm *fuzz_form(uint8_t choice);

#endif
