/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "fuzz_forms.h"

#include "array_count.h"
#include "lights_saved.h"
#include "train_saved.h"
#include "village_saved.h"

static const FuzzForm fuzz_forms[] = {
    {.name = "train", .saved = &train_saved},
    {.name = "lights", .saved = &lights_saved},
    {.name = "village", .saved = &village_saved},
};

const FuzzForm *fuzz_form(const uint8_t choice) {
    return &fuzz_forms[choice % ARRAY_COUNT(fuzz_forms)];
}
