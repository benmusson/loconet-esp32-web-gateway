/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_effects.h"

#include <stdio.h>
#include <string.h>

#define LIGHTS_NAME_LENGTH (sizeof(((ApiLightsEffect *)0)->name) - 1)

static void lights_effects_add(void *const context, const char *const name) {
    LightsEffects *const out = context;
    const size_t length = strlen(name) + 1;
    if (out->size + length > sizeof(out->names)) {
        out->size = sizeof(out->names);
        return;
    }
    memcpy(&out->names[out->size], name, length);
    out->size += length;
    out->count++;
}

bool lights_effects_parse(const char *const text, LightsEffects *const out) {
    out->size = 0;
    out->count = 0;
    char name[LIGHTS_NAME_LENGTH + 1];
    return api_codec_each_string(text, name, sizeof(name), lights_effects_add, out);
}

int lights_effect_id(const LightsEffects *const effects, const char *const name) {
    size_t offset = 0;
    for (int id = 0; id < effects->count; id++) {
        const char *const candidate = effects->names + offset;
        if (strcmp(candidate, name) == 0) return id;
        offset += strlen(candidate) + 1;
    }
    return LIGHTS_EFFECT_NONE;
}

static bool lights_placeholder(const char *const name) {
    return strcmp(name, "RSVD") == 0 || strcmp(name, "-") == 0;
}

bool lights_effects_next(
    const LightsEffects *const effects,
    LightsEffectCursor *const cursor,
    ApiLightsEffect *const out
) {
    while (cursor->id < effects->count) {
        const char *const name = effects->names + cursor->offset;
        const uint16_t id = cursor->id;
        cursor->offset += strlen(name) + 1;
        cursor->id++;
        if (lights_placeholder(name)) continue;
        *out = (ApiLightsEffect){.id = id};
        snprintf(out->name, sizeof(out->name), "%s", name);
        return true;
    }
    return false;
}
