/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "conformance.h"

#define CONFORMANCE_PATH_SIZE 1024

typedef void (*ConformanceRun)(Conformance *run, const cJSON *vectors);

typedef struct ConformanceFile {
    const char *name;
    ConformanceRun run;
} ConformanceFile;

static const ConformanceFile conformance_files[] = {
    {.name = "pure.json", .run = conformance_pure},
    {.name = "train_config.json", .run = conformance_train_config},
    {.name = "train_scenarios.json", .run = conformance_train},
    {.name = "lights_scenarios.json", .run = conformance_lights},
};

static cJSON *conformance_read(const char *const path) {
    FILE *const file = fopen(path, "rb");
    if (!file) return NULL;
    fseek(file, 0, SEEK_END);
    const long length = ftell(file);
    fseek(file, 0, SEEK_SET);
    char *const text = malloc((size_t)length + 1);
    const size_t read = text ? fread(text, 1, (size_t)length, file) : 0;
    fclose(file);
    if (!text) return NULL;
    text[read] = '\0';
    cJSON *const json = cJSON_Parse(text);
    free(text);
    return json;
}

int main(const int argc, char **const argv) {
    if (argc < 2) {
        fprintf(stderr, "usage: conformance <vectors folder> [--print]\n");
        return 2;
    }
    const bool print = argc > 2 && strcmp(argv[2], "--print") == 0;
    int failures = 0;
    int checked = 0;
    for (size_t i = 0; i < sizeof(conformance_files) / sizeof(conformance_files[0]); i++) {
        char path[CONFORMANCE_PATH_SIZE];
        snprintf(path, sizeof(path), "%s/%s", argv[1], conformance_files[i].name);
        cJSON *const vectors = conformance_read(path);
        if (!vectors) {
            fprintf(stderr, "FAIL %s: can't be read\n", path);
            return 1;
        }
        Conformance run = {.file = conformance_files[i].name, .failures = 0, .checked = 0, .print = print};
        conformance_files[i].run(&run, vectors);
        cJSON_Delete(vectors);
        failures += run.failures;
        checked += run.checked;
    }
    printf("%d of %d conformance checks pass\n", checked - failures, checked);
    return failures == 0 ? 0 : 1;
}
