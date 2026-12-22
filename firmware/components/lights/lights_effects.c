/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "lights_effects.h"

#include <stdio.h>
#include <string.h>

#define LIGHTS_NAME_LENGTH (sizeof(((ApiLightsEffect *)0)->name) - 1)
#define LIGHTS_UNICODE_DIGITS 4

typedef struct LightsScanner {
    const char *at;
    LightsEffects *out;
    size_t name_length;
} LightsScanner;

static void lights_skip_space(LightsScanner *const scanner) {
    while (*scanner->at == ' ' || *scanner->at == '\n' || *scanner->at == '\r' || *scanner->at == '\t') scanner->at++;
}

static void lights_put(LightsScanner *const scanner, const char character) {
    LightsEffects *const out = scanner->out;
    if (scanner->name_length >= LIGHTS_NAME_LENGTH || out->size + 1 >= sizeof(out->names)) return;
    out->names[out->size++] = character;
    scanner->name_length++;
}

static bool lights_escape(LightsScanner *const scanner) {
    const char escaped = *scanner->at++;
    if (escaped == '\0') return false;
    if (escaped != 'u') {
        lights_put(scanner, escaped == 'n' || escaped == 't' ? ' ' : escaped);
        return true;
    }
    for (int i = 0; i < LIGHTS_UNICODE_DIGITS; i++) {
        if (*scanner->at++ == '\0') return false;
    }
    lights_put(scanner, '?');
    return true;
}

static bool lights_scan_name(LightsScanner *const scanner) {
    LightsEffects *const out = scanner->out;
    const size_t start = out->size;
    scanner->name_length = 0;
    for (;;) {
        const char character = *scanner->at++;
        if (character == '\0') return false;
        if (character == '"') break;
        if (character != '\\') {
            lights_put(scanner, character);
        } else if (!lights_escape(scanner)) {
            return false;
        }
    }
    if (out->size >= sizeof(out->names)) {
        out->size = start;
        return true;
    }
    out->names[out->size++] = '\0';
    out->count++;
    return true;
}

bool lights_effects_parse(const char *const text, LightsEffects *const out) {
    out->size = 0;
    out->count = 0;
    LightsScanner scanner = {.at = text, .out = out};
    lights_skip_space(&scanner);
    if (*scanner.at++ != '[') return false;
    for (;;) {
        lights_skip_space(&scanner);
        const char next = *scanner.at++;
        if (next == ']') return true;
        if (next == ',') continue;
        if (next != '"' || !lights_scan_name(&scanner)) return false;
    }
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
