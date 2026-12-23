/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef SETTINGS_H
#define SETTINGS_H

#include <stdbool.h>
#include <stddef.h>

#include "api_codec.h"

/** @brief Where settings are kept: read them into @c load's @p out, or write @c save's @p value. */
typedef struct SettingsStore {
    /** @brief True when saved settings were read and can be used. @p out is then incomplete. */
    bool (*load)(void *context, void *out);
    /** @brief True when @p value was written. */
    bool (*save)(void *context, const void *value);
    void *context;
} SettingsStore;

/** @brief What keeps the settings whole while one task reads them and another changes them. */
typedef struct SettingsLock {
    void (*take)(void *context);
    void (*give)(void *context);
    void *context;
} SettingsLock;

/** @brief How a settings change went. */
typedef enum SettingsResult {
    SETTINGS_SAVED = 0,
    SETTINGS_REFUSED,
    SETTINGS_NOT_WRITTEN,
} SettingsResult;

/**
 * @brief One kind of settings: where they are kept and in which form, the settings in use with whether they were ever
 *        saved, laid out as the API's {saved, config} reply so it can be sent as it is, what else stops a change, and
 *        what a change does once it is saved.
 */
typedef struct SettingsResource {
    const ApiCodecSaved *form;
    SettingsStore store;
    SettingsLock lock;
    /** @brief The settings to use when none are saved or the saved ones can't be used. */
    void (*defaults)(void *out);
    /** @brief What else stops @p config being used, such as the lights board, or NULL; may be NULL itself. */
    const char *(*problem)(const void *config);
    /** @brief Put saved settings to use; may be NULL. */
    void (*apply)(const void *config);
    /** @brief The API reply the settings live in, its saved flag and its config. */
    const void *reply;
    bool *saved;
    void *config;
} SettingsResource;

/** @brief Called with the reply under the lock, to send it without a copy. */
typedef void (*SettingsVisit)(void *context, const void *reply);

/** @brief Load the saved settings or take the defaults, before any task uses them. Returns whether they were saved. */
bool settings_start(SettingsResource *resource);

/** @brief What stops @p config being used, checked as the saved form checks what it reads and then by the resource, or
 * NULL. */
const char *settings_problem(const SettingsResource *resource, const void *config);

/**
 * @brief Check @p config, save it, use it in place of the settings in use and apply it. A refused or unwritten change
 *        leaves the settings in use and their saved flag as they were.
 * @param problem Receives why a change was refused.
 */
SettingsResult settings_configure(SettingsResource *resource, const void *config, const char **problem);

/** @brief Hand @p visit the reply, {saved, config}, while holding the lock. */
void settings_read(SettingsResource *resource, SettingsVisit visit, void *context);

#endif
