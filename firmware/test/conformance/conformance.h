/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef CONFORMANCE_H
#define CONFORMANCE_H

#include <stdbool.h>

#include "cJSON.h"

/** @brief Where a vector file's results go: how many failed, and whether to print what each step gave. */
typedef struct Conformance {
    const char *file;
    int failures;
    int checked;
    bool print;
} Conformance;

/** @brief Count a check; when it failed, say which case and what was wrong. */
void conformance_check(Conformance *run, bool passed, const char *name, const char *detail);

/** @brief Check that every member @p expected states is in @p actual with the same value, arrays item by item. */
void conformance_match(Conformance *run, const char *name, const cJSON *expected, const cJSON *actual);

/** @brief @p patch merged into @p base, objects member by member and anything else replaced. Takes @p base. */
cJSON *conformance_merge(cJSON *base, const cJSON *patch);

/** @brief The pure functions both sides have: sun days and sunsets, xorshift, clock text and minutes, the schedule and
 *        zone routes. */
void conformance_pure(Conformance *run, const cJSON *vectors);

/** @brief Each configuration's first problem, or null. */
void conformance_train_config(Conformance *run, const cJSON *vectors);

/** @brief Train scenarios: a configuration, a seed and steps, with the status expected after some of them. */
void conformance_train(Conformance *run, const cJSON *vectors);

/** @brief Lights scenarios: settings, houses, a seed and steps, with the status expected after some of them. */
void conformance_lights(Conformance *run, const cJSON *vectors);

#endif
