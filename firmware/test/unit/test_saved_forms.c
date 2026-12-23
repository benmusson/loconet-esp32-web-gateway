/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "codec_print.h"
#include "array_count.h"
#include "lights_saved.h"
#include "test.h"
#include "train_saved.h"
#include "village_saved.h"

#define SAVED_FORM_TEXT_SIZE 64

typedef struct SavedForm {
    const ApiCodecSaved *saved;
    size_t size;
    void (*defaults)(void *out);
} SavedForm;

static void train_defaults(void *const out) {
    train_default_config(out);
}

static void lights_defaults(void *const out) {
    memcpy(out, &api_lights_config_default, sizeof(api_lights_config_default));
}

static void village_defaults(void *const out) {
    village_default_config(out);
}

static const SavedForm saved_forms[] = {
    {.saved = &train_saved, .size = sizeof(TrainConfig), .defaults = train_defaults},
    {.saved = &lights_saved, .size = sizeof(ApiLightsConfig), .defaults = lights_defaults},
    {.saved = &village_saved, .size = sizeof(VillageConfig), .defaults = village_defaults},
};

typedef void (*SavedFormCheck)(const SavedForm *form, void *defaults, void *read);

static void each_saved_form(const SavedFormCheck check) {
    for (size_t i = 0; i < ARRAY_COUNT(saved_forms); i++) {
        const SavedForm *const form = &saved_forms[i];
        void *const defaults = calloc(1, form->size);
        void *const read = calloc(1, form->size);
        form->defaults(defaults);
        check(form, defaults, read);
        free(read);
        free(defaults);
    }
}

static void defaults_come_back_the_same_at_the_newest_version(
    const SavedForm *const form,
    void *const defaults,
    void *const read
) {
    ApiError error;
    char *const text = api_codec_print_saved(form->saved, defaults);
    char version[SAVED_FORM_TEXT_SIZE];
    snprintf(version, sizeof(version), "\"version\":%d", form->saved->version);
    TEST_ASSERT(strstr(text, version) != NULL);
    TEST_ASSERT(api_codec_parse_saved(form->saved, text, read, &error));
    TEST_ASSERT(memcmp(defaults, read, form->size) == 0);
    free(text);
}

static void an_empty_form_reads_as_the_defaults(const SavedForm *const form, void *const defaults, void *const read) {
    ApiError error;
    TEST_ASSERT(api_codec_parse_saved(form->saved, "{}", read, &error));
    TEST_ASSERT(memcmp(defaults, read, form->size) == 0);
}

static void a_newer_or_broken_form_is_refused(const SavedForm *const form, void *const defaults, void *const read) {
    (void)defaults;
    ApiError error;
    char newer[SAVED_FORM_TEXT_SIZE];
    snprintf(newer, sizeof(newer), "{\"version\":%d}", form->saved->version + 1);
    TEST_ASSERT(!api_codec_parse_saved(form->saved, newer, read, &error));
    char unknown[SAVED_FORM_TEXT_SIZE];
    snprintf(unknown, sizeof(unknown), "version %d is unknown to this firmware", form->saved->version + 1);
    TEST_ASSERT(strcmp(error.message, unknown) == 0);
    TEST_ASSERT(!api_codec_parse_saved(form->saved, "{\"version\":0}", read, &error));
    TEST_ASSERT(!api_codec_parse_saved(form->saved, "[1]", read, &error));
    TEST_ASSERT(!api_codec_parse_saved(form->saved, "{", read, &error));
    TEST_ASSERT(!api_codec_parse_saved(form->saved, "not json", read, &error));
}

static void every_form_keeps_its_defaults(void) {
    each_saved_form(defaults_come_back_the_same_at_the_newest_version);
}

static void every_form_reads_nothing_as_its_defaults(void) {
    each_saved_form(an_empty_form_reads_as_the_defaults);
}

static void every_form_refuses_what_it_cannot_read(void) {
    each_saved_form(a_newer_or_broken_form_is_refused);
}

static const Test tests[] = {
    {.name = "every form keeps its defaults at its newest version", .run = every_form_keeps_its_defaults},
    {.name = "every form reads nothing as its defaults", .run = every_form_reads_nothing_as_its_defaults},
    {.name = "every form refuses what it cannot read", .run = every_form_refuses_what_it_cannot_read},
};

const TestSuite saved_forms_tests = {.name = "saved forms", .tests = tests, .count = TEST_COUNT(tests)};
