/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_learn.h"

#include "train_motion.h"
#include "train_route.h"

static const TrainOutput train_unchanged = {.changed = false};

static int64_t train_learn_silence_ms(const Train *const train) {
    uint16_t longest_s = 0;
    for (uint8_t i = 0; i < train_zone_count(&train->config); i++) {
        const uint16_t timeout_s = train->config.zones[i].timeout_s;
        if (timeout_s > longest_s) longest_s = timeout_s;
    }
    return (int64_t)longest_s * TRAIN_MS_PER_S;
}

TrainOutput train_learn_start(Train *const train, TrainLearn *const learn, const int64_t now_ms) {
    const uint32_t lights = train_lights_mask(&train->config.train);
    const TrainDriveRequest request = {
        .set_speed = true,
        .speed = train_pace_speed(&train->config, TRAIN_PACE_REGULAR),
        .set_direction = true,
        .direction = LOCONET_DIRECTION_FORWARD,
        .function_mask = lights,
        .functions = lights,
    };
    const TrainOutput out = train_drive(train, &request);
    train->learning = true;
    train_learn_begin(learn, train_learn_silence_ms(train), now_ms);
    return out;
}

static TrainOutput train_learn_end(Train *const train) {
    train->learning = false;
    train_halt(train, TRAIN_STOPPED);
    return (TrainOutput){.changed = true};
}

TrainOutput train_learn_report(
    Train *const train,
    TrainLearn *const learn,
    const uint16_t address,
    const bool on,
    const int64_t now_ms
) {
    const bool ended = train_learn_sensor(learn, address, on, now_ms);
    return ended && train->learning ? train_learn_end(train) : train_unchanged;
}

TrainOutput train_learn_tick(Train *const train, TrainLearn *const learn, const int64_t now_ms) {
    if (!train_learn_active(learn)) return train_unchanged;
    const bool stopped = train->state == TRAIN_STOPPED || train->state == TRAIN_STALLED;
    if (!train->learning || stopped) {
        train->learning = false;
        train_learn_cancel(learn);
        return (TrainOutput){.changed = true};
    }
    return train_learn_expire(learn, now_ms) ? train_learn_end(train) : train_unchanged;
}
