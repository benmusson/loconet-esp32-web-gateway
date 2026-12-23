/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef JSON_STORE_H
#define JSON_STORE_H

#include <stdbool.h>

#include "api_codec.h"
#include "esp_err.h"
#include "nvs.h"

/** @brief Settings kept in NVS in their saved JSON form: where, and in which form, which also says what can be used. */
typedef struct JsonStore {
    const char *partition;
    const char *name;
    const ApiCodecSaved *saved;
} JsonStore;

/**
 * @brief Load saved settings into @p out a 2 KB blob at a time, or as the one string or blob older firmware saved them
 *        in. Returns whether they were saved and can be used; @p out is then incomplete and wants its defaults. Loads
 *        and saves share one static work area: loads run while the gateway boots, saves only on the web server's task.
 */
bool json_store_load(const JsonStore *store, void *out);

/**
 * @brief Save settings as blobs of 2 KB written one after another as they are encoded, so they are never held whole.
 *        The new blobs go under the other of two sets of keys and a small head names the set once they are all
 *        written, so a save cut short leaves the last settings in place.
 */
esp_err_t json_store_save(const JsonStore *store, const void *value);

#endif
