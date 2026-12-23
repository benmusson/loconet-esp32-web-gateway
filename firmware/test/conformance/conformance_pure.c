/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "conformance.h"
#include "conformance_values.h"
#include "lights_sun.h"
#include "train.h"
#include "train_clock.h"
#include "train_plan.h"
#include "train_route.h"

#define CONFORMANCE_NAME_SIZE 96

static int32_t conformance_day(const cJSON *const date) {
    return lights_sun_day(
        cJSON_GetArrayItem(date, 0)->valueint,
        cJSON_GetArrayItem(date, 1)->valueint,
        cJSON_GetArrayItem(date, 2)->valueint
    );
}

static void conformance_sun_days(Conformance *const run, const cJSON *const cases) {
    const cJSON *item;
    cJSON_ArrayForEach(item, cases) {
        const int32_t day = conformance_day(cJSON_GetObjectItem(item, "date"));
        conformance_check(run, day == cJSON_GetObjectItem(item, "day")->valueint, "sun_day", "wrong day");
    }
}

static void conformance_sunsets(Conformance *const run, const cJSON *const cases) {
    const cJSON *item;
    cJSON_ArrayForEach(item, cases) {
        const int32_t minute = lights_sun_set(
            conformance_day(cJSON_GetObjectItem(item, "date")),
            cJSON_GetObjectItem(item, "latitude")->valueint,
            cJSON_GetObjectItem(item, "longitude")->valueint
        );
        const cJSON *const expected = cJSON_GetObjectItem(item, "minute");
        const int within = cJSON_GetObjectItem(item, "within")->valueint;
        const bool passed = cJSON_IsNull(expected)
                              ? minute == LIGHTS_SUN_NONE
                              : minute != LIGHTS_SUN_NONE && abs(minute - expected->valueint) <= within;
        char detail[CONFORMANCE_NAME_SIZE];
        snprintf(detail, sizeof(detail), "got minute %d", (int)minute);
        conformance_check(run, passed, "sunset", detail);
    }
}

static void conformance_xorshift(Conformance *const run, const cJSON *const cases) {
    const cJSON *item;
    cJSON_ArrayForEach(item, cases) {
        uint32_t state = train_random_seed((uint32_t)cJSON_GetObjectItem(item, "seed")->valuedouble);
        const cJSON *value;
        cJSON_ArrayForEach(value, cJSON_GetObjectItem(item, "values")) {
            conformance_check(
                run,
                train_random_next(&state) == (uint32_t)value->valuedouble,
                "xorshift",
                "wrong value"
            );
        }
    }
}

static void conformance_clock(Conformance *const run, const cJSON *const cases) {
    const cJSON *item;
    cJSON_ArrayForEach(item, cases) {
        const int minute = cJSON_GetObjectItem(item, "minute")->valueint;
        const char *const text = cJSON_GetObjectItem(item, "text")->valuestring;
        char written[TRAIN_CLOCK_SIZE];
        train_clock_text(minute, written);
        conformance_check(run, strcmp(written, text) == 0, "clock text", written);
        conformance_check(run, train_clock_minute(text) == minute % TRAIN_MINUTES_PER_DAY, "clock minute", text);
    }
}

static void conformance_schedules(Conformance *const run, const cJSON *const cases) {
    const cJSON *item;
    cJSON_ArrayForEach(item, cases) {
        TrainConfig config;
        if (!conformance_train_config_of(cJSON_GetObjectItem(item, "config"), &config)) {
            conformance_check(run, false, "schedule", "the configuration doesn't read");
            continue;
        }
        const int minute = cJSON_GetObjectItem(item, "minute")->valueint;
        const int day = train_schedule_active_day(&config.schedule, minute);
        const int next = train_schedule_next_start(&config.schedule, minute);
        cJSON *const actual = cJSON_CreateObject();
        cJSON_AddItemToObject(actual, "active_day", day == TRAIN_NO_DAY ? cJSON_CreateNull() : cJSON_CreateNumber(day));
        cJSON_AddItemToObject(
            actual,
            "next_start",
            next == TRAIN_MINUTE_UNKNOWN ? cJSON_CreateNull() : cJSON_CreateNumber(next)
        );
        conformance_match(
            run,
            cJSON_GetObjectItem(item, "name")->valuestring,
            cJSON_GetObjectItem(item, "expect"),
            actual
        );
        cJSON_Delete(actual);
    }
}

static cJSON *conformance_zone(const uint8_t zone) {
    return zone == TRAIN_NO_ZONE ? cJSON_CreateNull() : cJSON_CreateNumber(zone);
}

static void conformance_zones(Conformance *const run, const cJSON *const cases) {
    const cJSON *item;
    cJSON_ArrayForEach(item, cases) {
        TrainConfig config;
        if (!conformance_train_config_of(cJSON_GetObjectItem(item, "config"), &config)) {
            conformance_check(run, false, "zones", "the configuration doesn't read");
            continue;
        }
        const cJSON *const from = cJSON_GetObjectItem(item, "zone");
        const uint8_t zone = cJSON_IsNull(from) ? TRAIN_NO_ZONE : (uint8_t)from->valueint;
        const LocoNetDirection direction = conformance_direction(cJSON_GetObjectItem(item, "direction"));
        cJSON *const actual = cJSON_CreateObject();
        cJSON_AddItemToObject(actual, "ahead", conformance_zone(train_zone_ahead(&config, zone, direction)));
        const cJSON *const to = cJSON_GetObjectItem(item, "to");
        if (to && zone != TRAIN_NO_ZONE) {
            cJSON_AddNumberToObject(
                actual,
                "distance",
                train_zone_distance(&config, zone, (uint8_t)to->valueint, direction)
            );
        }
        conformance_match(
            run,
            cJSON_GetObjectItem(item, "name")->valuestring,
            cJSON_GetObjectItem(item, "expect"),
            actual
        );
        cJSON_Delete(actual);
    }
}

void conformance_pure(Conformance *const run, const cJSON *const vectors) {
    conformance_sun_days(run, cJSON_GetObjectItem(vectors, "sun_day"));
    conformance_sunsets(run, cJSON_GetObjectItem(vectors, "sunset"));
    conformance_xorshift(run, cJSON_GetObjectItem(vectors, "xorshift"));
    conformance_clock(run, cJSON_GetObjectItem(vectors, "clock"));
    conformance_schedules(run, cJSON_GetObjectItem(vectors, "schedule"));
    conformance_zones(run, cJSON_GetObjectItem(vectors, "zones"));
}
