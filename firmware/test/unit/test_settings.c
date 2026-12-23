/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <string.h>

#include "settings.h"
#include "test.h"
#include "train_saved.h"

typedef struct FakeStore {
    bool has;
    bool writes;
    int saves;
    TrainConfig kept;
} FakeStore;

static FakeStore store;
static ApiTrainSettings reply;
static int applied;
static int locks;

static bool fake_load(void *const context, void *const out) {
    const FakeStore *const fake = context;
    if (fake->has) memcpy(out, &fake->kept, sizeof(fake->kept));
    return fake->has;
}

static bool fake_save(void *const context, const void *const value) {
    FakeStore *const fake = context;
    fake->saves++;
    if (!fake->writes) return false;
    memcpy(&fake->kept, value, sizeof(fake->kept));
    fake->has = true;
    return true;
}

static void fake_take(void *const context) {
    (void)context;
    locks++;
}

static void fake_give(void *const context) {
    (void)context;
    locks--;
}

static void fake_defaults(void *const out) {
    train_default_config(out);
}

static void fake_apply(const void *const config) {
    (void)config;
    applied++;
}

static SettingsResource resource(void) {
    store.writes = true;
    applied = 0;
    locks = 0;
    return (SettingsResource){
        .form = &train_saved,
        .store = {.load = fake_load, .save = fake_save, .context = &store},
        .lock = {.take = fake_take, .give = fake_give, .context = NULL},
        .defaults = fake_defaults,
        .problem = NULL,
        .apply = fake_apply,
        .reply = &reply,
        .saved = &reply.saved,
        .config = &reply.config,
    };
}

static TrainConfig changed(const uint16_t address) {
    TrainConfig config;
    train_default_config(&config);
    config.train.address = address;
    return config;
}

static void it_loads_what_was_saved_or_takes_the_defaults(void) {
    store = (FakeStore){.has = false};
    SettingsResource settings = resource();
    TEST_ASSERT(!settings_start(&settings) && !reply.saved && reply.config.train.address == changed(2).train.address);
    store = (FakeStore){.has = true, .kept = changed(9)};
    settings = resource();
    TEST_ASSERT(settings_start(&settings) && reply.saved && reply.config.train.address == 9);
}

static void a_refused_change_leaves_the_settings_as_they_were(void) {
    store = (FakeStore){.has = false};
    SettingsResource settings = resource();
    settings_start(&settings);
    TrainConfig broken = changed(5);
    broken.zones[1].sensor = broken.zones[0].sensor;
    const char *problem = NULL;
    TEST_ASSERT(settings_configure(&settings, &broken, &problem) == SETTINGS_REFUSED);
    TEST_ASSERT(problem && strcmp(problem, "Two zones share a sensor") == 0);
    TEST_ASSERT(!reply.saved && reply.config.train.address != 5 && store.saves == 0 && applied == 0);
}

static void a_good_change_is_saved_used_and_applied(void) {
    store = (FakeStore){.has = false};
    SettingsResource settings = resource();
    settings_start(&settings);
    const TrainConfig config = changed(7);
    const char *problem = "unset";
    TEST_ASSERT(settings_configure(&settings, &config, &problem) == SETTINGS_SAVED && problem == NULL);
    TEST_ASSERT(reply.saved && reply.config.train.address == 7 && store.kept.train.address == 7);
    TEST_ASSERT(applied == 1 && locks == 0);
}

static void an_unwritten_change_is_reported_and_not_applied(void) {
    store = (FakeStore){.has = false};
    SettingsResource settings = resource();
    settings_start(&settings);
    store.writes = false;
    const TrainConfig config = changed(8);
    const char *problem = NULL;
    TEST_ASSERT(settings_configure(&settings, &config, &problem) == SETTINGS_NOT_WRITTEN);
    TEST_ASSERT(!reply.saved && reply.config.train.address != 8 && applied == 0);
}

static const char *no_board(const void *const config) {
    const TrainConfig *const train = config;
    return train->train.address == 3 ? "Not this one" : NULL;
}

static void the_resource_can_refuse_what_the_form_allows(void) {
    store = (FakeStore){.has = false};
    SettingsResource settings = resource();
    settings.problem = no_board;
    settings_start(&settings);
    const TrainConfig config = changed(3);
    const char *problem = NULL;
    TEST_ASSERT(settings_configure(&settings, &config, &problem) == SETTINGS_REFUSED);
    TEST_ASSERT(strcmp(problem, "Not this one") == 0 && store.saves == 0);
}

static void read_reply(void *const context, const void *const value) {
    *(const void **)context = value;
}

static void reading_hands_over_the_reply_under_the_lock(void) {
    SettingsResource settings = resource();
    const void *seen = NULL;
    settings_read(&settings, read_reply, &seen);
    TEST_ASSERT(seen == &reply && locks == 0);
}

static const Test tests[] = {
    {.name = "it loads what was saved or takes the defaults", .run = it_loads_what_was_saved_or_takes_the_defaults},
    {.name = "a refused change leaves the settings as they were",
     .run = a_refused_change_leaves_the_settings_as_they_were},
    {.name = "a good change is saved, used and applied", .run = a_good_change_is_saved_used_and_applied},
    {.name = "an unwritten change is reported and not applied", .run = an_unwritten_change_is_reported_and_not_applied},
    {.name = "the resource can refuse what the form allows", .run = the_resource_can_refuse_what_the_form_allows},
    {.name = "reading hands over the reply under the lock", .run = reading_hands_over_the_reply_under_the_lock},
};

const TestSuite settings_tests = {.name = "settings", .tests = tests, .count = TEST_COUNT(tests)};
