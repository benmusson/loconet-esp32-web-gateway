/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_settings.h"

#include "gateway.h"
#include "gateway_train.h"
#include "network_time.h"
#include "settings_esp.h"
#include "train_saved.h"

static ApiTrainSettings train_reply;
static SemaphoreHandle_t train_lock;
static JsonStore train_store = {.partition = NVS_DEFAULT_PART_NAME, .name = "train", .saved = &train_saved};

static void train_settings_defaults(void *const out) {
    train_default_config(out);
}

static void train_settings_apply(const void *const value) {
    const TrainConfig *const config = value;
    network_time_set_zone(config->schedule.time_zone);
    GatewayState *const state = gateway_lock();
    gateway_train_apply(state, train_configure(&state->train, config));
    gateway_unlock();
}

SettingsResource train_settings = {
    .form = &train_saved,
    .store = {.load = settings_esp_load, .save = settings_esp_save, .context = &train_store},
    .lock = {.take = settings_esp_take, .give = settings_esp_give, .context = &train_lock},
    .defaults = train_settings_defaults,
    .problem = NULL,
    .apply = train_settings_apply,
    .reply = &train_reply,
    .saved = &train_reply.saved,
    .config = &train_reply.config,
};

esp_err_t train_settings_start(void) {
    return settings_esp_start(&train_settings, &train_lock);
}

const TrainConfig *train_settings_config(void) {
    return &train_reply.config;
}
