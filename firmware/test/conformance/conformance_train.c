/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "api_map_train.h"
#include "conformance.h"
#include "conformance_values.h"
#include "json_codec.h"
#include "train_learn.h"

#define CONFORMANCE_NAME_SIZE 128

typedef struct ConformanceTrain {
    Train train;
    TrainLearn learn;
    int64_t now_ms;
} ConformanceTrain;

static ConformanceTrain conformance_world;

void conformance_train_config(Conformance *const run, const cJSON *const vectors) {
    const cJSON *item;
    cJSON_ArrayForEach(item, vectors) {
        const char *const name = cJSON_GetObjectItem(item, "name")->valuestring;
        TrainConfig config;
        if (!conformance_train_config_of(cJSON_GetObjectItem(item, "config"), &config)) {
            conformance_check(run, false, name, "the configuration doesn't read");
            continue;
        }
        const char *const problem = train_config_problem(&config);
        cJSON *const actual = problem ? cJSON_CreateString(problem) : cJSON_CreateNull();
        cJSON *const expected = cJSON_CreateObject();
        cJSON_AddItemReferenceToObject(expected, "problem", cJSON_GetObjectItem(item, "problem"));
        cJSON *const wrapped = cJSON_CreateObject();
        cJSON_AddItemToObject(wrapped, "problem", actual);
        conformance_match(run, name, expected, wrapped);
        cJSON_Delete(wrapped);
        cJSON_Delete(expected);
    }
}

static int64_t conformance_at(const cJSON *const step, const int64_t now_ms) {
    const cJSON *const at = cJSON_GetObjectItem(step, "at");
    return cJSON_IsNumber(at) ? (int64_t)at->valuedouble : now_ms;
}

static bool conformance_flag(const cJSON *const object, const char *const name, const bool otherwise) {
    const cJSON *const flag = cJSON_GetObjectItem(object, name);
    return cJSON_IsBool(flag) ? cJSON_IsTrue(flag) : otherwise;
}

static TrainLink conformance_link(const cJSON *const link) {
    return (TrainLink){
        .held = conformance_flag(link, "held", true),
        .acquiring = conformance_flag(link, "acquiring", false),
        .failed = conformance_flag(link, "failed", false),
        .power_off = conformance_flag(link, "power_off", false),
    };
}

static TrainDriveRequest conformance_drive_request(const cJSON *const drive) {
    const cJSON *const speed = cJSON_GetObjectItem(drive, "speed");
    const cJSON *const direction = cJSON_GetObjectItem(drive, "direction");
    TrainDriveRequest request = {
        .set_speed = cJSON_IsNumber(speed),
        .speed = cJSON_IsNumber(speed) ? (uint8_t)speed->valueint : 0,
        .set_direction = cJSON_IsString(direction),
        .direction = conformance_direction(direction),
    };
    const cJSON *function;
    cJSON_ArrayForEach(function, cJSON_GetObjectItem(drive, "functions")) {
        const uint32_t bit = LOCONET_FUNCTION(atoi(function->string));
        request.function_mask |= bit;
        if (cJSON_IsTrue(function)) request.functions |= bit;
    }
    return request;
}

static void conformance_train_step(ConformanceTrain *const world, const cJSON *const step) {
    Train *const train = &world->train;
    world->now_ms = conformance_at(step, world->now_ms);
    const int64_t now_ms = world->now_ms;
    const cJSON *const sensor = cJSON_GetObjectItem(step, "sensor");
    const cJSON *const tick = cJSON_GetObjectItem(step, "tick");
    if (cJSON_IsNumber(sensor)) {
        const bool on = conformance_flag(step, "on", true);
        train_learn_report(train, &world->learn, (uint16_t)sensor->valueint, on, now_ms);
        train_sensor(train, (uint16_t)sensor->valueint, on, now_ms);
    } else if (cJSON_IsObject(tick)) {
        const cJSON *const minute = cJSON_GetObjectItem(tick, "minute");
        train_learn_tick(train, &world->learn, now_ms);
        train_tick(
            train,
            now_ms,
            cJSON_IsNumber(minute) ? minute->valueint : TRAIN_MINUTE_UNKNOWN,
            conformance_link(cJSON_GetObjectItem(tick, "link"))
        );
    } else if (cJSON_GetObjectItem(step, "start")) {
        train_start(train);
    } else if (cJSON_GetObjectItem(step, "stop")) {
        train_stop(train);
    } else if (cJSON_GetObjectItem(step, "finish")) {
        train_finish(train, conformance_flag(cJSON_GetObjectItem(step, "finish"), "lights_off", false), now_ms);
    } else if (cJSON_GetObjectItem(step, "drive")) {
        const TrainDriveRequest request = conformance_drive_request(cJSON_GetObjectItem(step, "drive"));
        train_drive(train, &request);
    } else if (cJSON_GetObjectItem(step, "learn")) {
        train_learn_start(train, &world->learn, now_ms);
    }
}

static cJSON *conformance_train_actual(const ConformanceTrain *const world) {
    static ApiTrainStatus status;
    static ApiTrainLearn learn;
    api_map_train_status(&world->train, world->now_ms, &status);
    api_map_train_learn(&world->learn, &learn);
    cJSON *const actual = cJSON_CreateObject();
    cJSON_AddItemToObject(actual, "train", json_of(&api_train_status_codec, &status));
    cJSON_AddItemToObject(actual, "learn", json_of(&api_train_learn_codec, &learn));
    return actual;
}

static void conformance_train_scenario(Conformance *const run, const cJSON *const scenario) {
    const char *const name = cJSON_GetObjectItem(scenario, "name")->valuestring;
    TrainConfig config;
    if (!conformance_train_config_of(cJSON_GetObjectItem(scenario, "config"), &config)) {
        conformance_check(run, false, name, "the configuration doesn't read");
        return;
    }
    ConformanceTrain *const world = &conformance_world;
    memset(world, 0, sizeof(*world));
    train_init(&world->train, &config, (uint32_t)cJSON_GetObjectItem(scenario, "seed")->valuedouble);
    train_learn_init(&world->learn);
    int index = 0;
    const cJSON *step;
    cJSON_ArrayForEach(step, cJSON_GetObjectItem(scenario, "steps")) {
        conformance_train_step(world, step);
        const cJSON *const expected = cJSON_GetObjectItem(step, "expect");
        if (expected || run->print) {
            cJSON *const actual = conformance_train_actual(world);
            char label[CONFORMANCE_NAME_SIZE];
            snprintf(label, sizeof(label), "%s, step %d", name, index);
            if (expected) conformance_match(run, label, expected, actual);
            if (run->print) {
                char *const text = cJSON_PrintUnformatted(actual);
                printf("%s: %s\n", label, text);
                free(text);
            }
            cJSON_Delete(actual);
        }
        index++;
    }
}

void conformance_train(Conformance *const run, const cJSON *const vectors) {
    const cJSON *scenario;
    cJSON_ArrayForEach(scenario, vectors) conformance_train_scenario(run, scenario);
}
