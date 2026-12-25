/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "settings.h"

#include <string.h>

static size_t settings_size(const SettingsResource *const resource) {
    return resource->form->type->size;
}

bool settings_start(SettingsResource *const resource) {
    const bool saved = resource->store.load(resource->store.context, resource->config);
    if (!saved) resource->defaults(resource->config);
    *resource->saved = saved;
    return saved;
}

const char *settings_problem(const SettingsResource *const resource, const void *const config) {
    const char *const form = resource->form->problem ? resource->form->problem(config) : NULL;
    if (form) return form;
    return resource->problem ? resource->problem(config) : NULL;
}

SettingsResult settings_configure(
    SettingsResource *const resource,
    const void *const config,
    const char **const problem
) {
    *problem = settings_problem(resource, config);
    if (*problem) return SETTINGS_REFUSED;
    if (!resource->store.save(resource->store.context, config)) return SETTINGS_NOT_WRITTEN;
    resource->lock.take(resource->lock.context);
    memcpy(resource->config, config, settings_size(resource));
    *resource->saved = true;
    resource->lock.give(resource->lock.context);
    if (resource->apply) resource->apply(config);
    return SETTINGS_SAVED;
}

void settings_read(SettingsResource *const resource, const SettingsVisit visit, void *const context) {
    resource->lock.take(resource->lock.context);
    visit(context, resource->reply);
    resource->lock.give(resource->lock.context);
}
