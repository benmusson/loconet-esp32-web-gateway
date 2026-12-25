/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train_harness.h"

#include <stdio.h>

const TrainLink held = {.held = true};
const TrainLink released = {.held = false};

Train train;
int64_t now;

void loop_zones(TrainConfig *const config) {
    const TrainZone zone = config->zones[0];
    config->zones_count = LOOP_ZONES;
    for (uint8_t i = 0; i < LOOP_ZONES; i++) {
        const uint8_t number = (uint8_t)(i + 1);
        TrainZone *const out = &config->zones[i];
        *out = (TrainZone){
            .sensor = number,
            .station = number == STATION_ONE || number == STATION_TWO,
            .approach_speed = zone.approach_speed,
            .stop_delay_s = zone.stop_delay_s,
            .timeout_s = zone.timeout_s,
        };
        snprintf(out->name, sizeof(out->name), "Zone %u", number);
    }
}

TrainConfig calm_config(void) {
    TrainConfig config;
    train_default_config(&config);
    loop_zones(&config);
    config.timetable.reverse_percent = 0;
    config.timetable.extra_laps_percent = 0;
    config.timetable.pace_percent = 0;
    config.timetable.dwell_min_s = DWELL_S;
    config.timetable.dwell_max_s = DWELL_S;
    return config;
}

void reset_with(const TrainConfig *const config) {
    train_init(&train, config, 1);
    now = SECOND_MS;
}

void reset(void) {
    const TrainConfig config = calm_config();
    reset_with(&config);
}

TrainOutput tick(const TrainLink link) {
    return train_tick(&train, now, TRAIN_MINUTE_UNKNOWN, link);
}

void enter(const uint8_t zone) {
    train_sensor(&train, train.config.zones[zone - 1].sensor, true, now);
}

void set_off(void) {
    train_start(&train);
    tick(released);
    tick(held);
}

void started_in_zone(const uint8_t zone) {
    reset();
    enter(zone);
    set_off();
}

void wait_for_deadline(void) {
    now = train.deadline_ms;
    tick(held);
}

void drive_at(const uint8_t speed) {
    const TrainDriveRequest request = {.set_speed = true, .speed = speed};
    train_drive(&train, &request);
    tick(held);
    tick(held);
}

uint8_t regular_speed(void) {
    return train.config.timetable.regular_speed;
}

uint8_t approach_speed(const uint8_t zone) {
    return train.config.zones[zone - 1].approach_speed;
}
