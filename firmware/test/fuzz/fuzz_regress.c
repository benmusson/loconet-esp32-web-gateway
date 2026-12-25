/* SPDX-License-Identifier: GPL-3.0-or-later */

#define _POSIX_C_SOURCE 200809L

#include <dirent.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "array_count.h"
#include "fuzz.h"
#include "fuzz_large.h"

#define FUZZ_PATH_SIZE 1024

typedef struct FuzzNamed {
    const char *name;
    FuzzTarget run;
} FuzzNamed;

static const FuzzNamed fuzz_targets[] = {
    {.name = "bodies", .run = fuzz_bodies},
    {.name = "store", .run = fuzz_store},
    {.name = "saved", .run = fuzz_saved},
    {.name = "find", .run = fuzz_find},
};

static uint8_t *fuzz_read_file(const char *const path, size_t *const size) {
    FILE *const file = fopen(path, "rb");
    if (!file) return NULL;
    fseek(file, 0, SEEK_END);
    const long length = ftell(file);
    fseek(file, 0, SEEK_SET);
    uint8_t *const data = malloc(length > 0 ? (size_t)length : 1);
    *size = data && length > 0 ? fread(data, 1, (size_t)length, file) : 0;
    fclose(file);
    return data;
}

static size_t fuzz_replay(const char *const root, const FuzzNamed *const target) {
    char folder[FUZZ_PATH_SIZE];
    snprintf(folder, sizeof(folder), "%s/%s", root, target->name);
    DIR *const directory = opendir(folder);
    if (!directory) return 0;
    size_t count = 0;
    for (const struct dirent *entry = readdir(directory); entry; entry = readdir(directory)) {
        if (entry->d_name[0] == '.') continue;
        char path[FUZZ_PATH_SIZE * 2];
        snprintf(path, sizeof(path), "%s/%s", folder, entry->d_name);
        size_t size = 0;
        uint8_t *const data = fuzz_read_file(path, &size);
        if (!data) continue;
        target->run(data, size);
        free(data);
        count++;
    }
    closedir(directory);
    return count;
}

int main(const int argc, char **const argv) {
    if (argc < 2) {
        fprintf(stderr, "usage: fuzz_regress <corpus folder>...\n");
        return 2;
    }
    size_t total = 0;
    for (size_t i = 0; i < ARRAY_COUNT(fuzz_targets); i++) {
        size_t count = 0;
        for (int folder = 1; folder < argc; folder++) count += fuzz_replay(argv[folder], &fuzz_targets[i]);
        printf("fuzz %s: %zu inputs replayed\n", fuzz_targets[i].name, count);
        total += count;
    }
    fuzz_large_inputs();
    printf("fuzz large inputs: read in bounded time\n");
    return total > 0 ? 0 : 1;
}
