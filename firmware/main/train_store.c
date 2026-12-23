/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_store.h"

#include "json_store.h"
#include "train_saved.h"

static bool train_store_check(const void *const value, ApiError *const error) {
    return train_saved_check(value, error);
}

static const JsonStore train_store = {
    .partition = NVS_DEFAULT_PART_NAME,
    .name = "train",
    .saved = &train_saved,
    .check = train_store_check,
};

bool train_store_load(TrainConfig *const out) {
    const bool loaded = json_store_load(&train_store, out);
    if (!loaded) train_default_config(out);
    return loaded;
}

esp_err_t train_store_save(const TrainConfig *const config) {
    return json_store_save(&train_store, config);
}
