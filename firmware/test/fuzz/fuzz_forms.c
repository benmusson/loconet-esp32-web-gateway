/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "fuzz_forms.h"

#include "lights_saved.h"
#include "train_saved.h"
#include "village_saved.h"

static bool fuzz_check_train(const void *const value, ApiError *const error) {
    return train_saved_check(value, error);
}

static bool fuzz_check_lights(const void *const value, ApiError *const error) {
    return lights_saved_check(value, error);
}

static bool fuzz_check_village(const void *const value, ApiError *const error) {
    return village_saved_check(value, error);
}

static const FuzzForm fuzz_forms[] = {
    {.name = "train", .saved = &train_saved, .check = fuzz_check_train},
    {.name = "lights", .saved = &lights_saved, .check = fuzz_check_lights},
    {.name = "village", .saved = &village_saved, .check = fuzz_check_village},
};

const FuzzForm *fuzz_form(const uint8_t choice) {
    return &fuzz_forms[choice % (sizeof(fuzz_forms) / sizeof(fuzz_forms[0]))];
}
