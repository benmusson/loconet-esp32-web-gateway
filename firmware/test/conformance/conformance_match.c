/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "conformance.h"

#define CONFORMANCE_PATH_SIZE 256
#define CONFORMANCE_DETAIL_SIZE 1024

void conformance_check(Conformance *const run, const bool passed, const char *const name, const char *const detail) {
    run->checked++;
    if (passed) return;
    run->failures++;
    fprintf(stderr, "FAIL %s: %s: %s\n", run->file, name, detail);
}

static bool conformance_same(const cJSON *const expected, const cJSON *const actual) {
    if (cJSON_IsNumber(expected)) return cJSON_IsNumber(actual) && expected->valuedouble == actual->valuedouble;
    if (cJSON_IsString(expected))
        return cJSON_IsString(actual) && strcmp(expected->valuestring, actual->valuestring) == 0;
    if (cJSON_IsBool(expected)) return cJSON_IsBool(actual) && cJSON_IsTrue(expected) == cJSON_IsTrue(actual);
    return cJSON_IsNull(expected) && cJSON_IsNull(actual);
}

static bool conformance_within(const cJSON *expected, const cJSON *actual, char *path, size_t size);

static bool conformance_members(
    const cJSON *const expected,
    const cJSON *const actual,
    char *const path,
    const size_t size
) {
    if (!cJSON_IsObject(actual)) return false;
    const size_t length = strlen(path);
    for (const cJSON *member = expected->child; member; member = member->next) {
        snprintf(path + length, size - length, ".%s", member->string);
        if (!conformance_within(member, cJSON_GetObjectItemCaseSensitive(actual, member->string), path, size)) {
            return false;
        }
    }
    path[length] = '\0';
    return true;
}

static bool conformance_items(
    const cJSON *const expected,
    const cJSON *const actual,
    char *const path,
    const size_t size
) {
    if (!cJSON_IsArray(actual) || cJSON_GetArraySize(actual) != cJSON_GetArraySize(expected)) return false;
    const size_t length = strlen(path);
    for (int i = 0; i < cJSON_GetArraySize(expected); i++) {
        snprintf(path + length, size - length, "[%d]", i);
        if (!conformance_within(cJSON_GetArrayItem(expected, i), cJSON_GetArrayItem(actual, i), path, size)) {
            return false;
        }
    }
    path[length] = '\0';
    return true;
}

static bool conformance_within(
    const cJSON *const expected,
    const cJSON *const actual,
    char *const path,
    const size_t size
) {
    if (!actual) return false;
    if (cJSON_IsObject(expected)) return conformance_members(expected, actual, path, size);
    if (cJSON_IsArray(expected)) return conformance_items(expected, actual, path, size);
    return conformance_same(expected, actual);
}

void conformance_match(
    Conformance *const run,
    const char *const name,
    const cJSON *const expected,
    const cJSON *const actual
) {
    char path[CONFORMANCE_PATH_SIZE] = "";
    const bool passed = conformance_within(expected, actual, path, sizeof(path));
    char detail[CONFORMANCE_DETAIL_SIZE] = "";
    if (!passed) {
        char *const got = cJSON_PrintUnformatted(actual);
        snprintf(detail, sizeof(detail), "at %s, got %s", path[0] ? path : "the top", got ? got : "nothing");
        free(got);
    }
    conformance_check(run, passed, name, detail);
}

cJSON *conformance_merge(cJSON *const base, const cJSON *const patch) {
    if (!cJSON_IsObject(base) || !cJSON_IsObject(patch)) {
        cJSON_Delete(base);
        return cJSON_Duplicate(patch, true);
    }
    for (const cJSON *member = patch->child; member; member = member->next) {
        cJSON *const existing = cJSON_DetachItemFromObjectCaseSensitive(base, member->string);
        cJSON_AddItemToObject(
            base,
            member->string,
            existing ? conformance_merge(existing, member) : cJSON_Duplicate(member, true)
        );
    }
    return base;
}
