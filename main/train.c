/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train.h"

#include <stdio.h>
#include <string.h>

#include "loconet.h"
#include "throttle.h"

#define TRAIN_DEFAULT_ADDRESS 2
#define TRAIN_DEFAULT_CRUISE_SPEED 40
#define TRAIN_DEFAULT_SPEED_LIMIT 80
#define TRAIN_DEFAULT_APPROACH_SPEED 20
#define TRAIN_DEFAULT_STOP_DELAY_S 3
#define TRAIN_DEFAULT_DWELL_S 20
#define TRAIN_DEFAULT_TIMEOUT_S 30
#define TRAIN_DEFAULT_SHOW_START (17 * 60)
#define TRAIN_DEFAULT_SHOW_END (21 * 60)
#define TRAIN_MS_PER_S 1000

static TrainOutput train_unchanged(void) {
    const TrainOutput output = {.changed = false};
    return output;
}

static TrainOutput train_changed(void) {
    const TrainOutput output = {.changed = true};
    return output;
}

static TrainZone train_default_zone(const uint8_t number) {
    TrainZone zone = {
        .sensor = number,
        .station = false,
        .approach_speed = TRAIN_DEFAULT_APPROACH_SPEED,
        .stop_delay_s = TRAIN_DEFAULT_STOP_DELAY_S,
        .dwell_s = TRAIN_DEFAULT_DWELL_S,
        .timeout_s = TRAIN_DEFAULT_TIMEOUT_S,
    };
    snprintf(zone.name, sizeof(zone.name), "Zone %u", number);
    return zone;
}

void train_default_config(TrainConfig *const out) {
    const TrainFunction lights = {.number = 0, .label = "Lights", .momentary = false};
    const TrainSchedule schedule = {
        .enabled = false,
        .start_minute = TRAIN_DEFAULT_SHOW_START,
        .end_minute = TRAIN_DEFAULT_SHOW_END,
        .time_zone = "UTC0",
    };
    *out = (TrainConfig){
        .address = TRAIN_DEFAULT_ADDRESS,
        .cruise_speed = TRAIN_DEFAULT_CRUISE_SPEED,
        .speed_limit = TRAIN_DEFAULT_SPEED_LIMIT,
        .lights_function = 0,
        .zone_count = TRAIN_ZONE_LIMIT,
        .function_count = 1,
        .functions = {lights},
        .schedule = schedule,
        .guest_mode = false,
    };
    for (uint8_t i = 0; i < TRAIN_ZONE_LIMIT; i++) out->zones[i] = train_default_zone((uint8_t)(i + 1));
}

static bool train_zone_valid(const TrainZone *const zone) {
    return zone->name[0] != '\0'
        && zone->sensor >= LOCONET_ADDRESS_MIN
        && zone->sensor <= LOCONET_ADDRESS_MAX
        && zone->approach_speed <= THROTTLE_SPEED_MAX
        && zone->timeout_s > 0;
}

static bool train_sensors_unique(const TrainConfig *const config) {
    for (uint8_t i = 0; i < config->zone_count; i++) {
        for (uint8_t j = (uint8_t)(i + 1); j < config->zone_count; j++) {
            if (config->zones[i].sensor == config->zones[j].sensor) return false;
        }
    }
    return true;
}

static bool train_functions_valid(const TrainConfig *const config) {
    if (config->function_count > TRAIN_FUNCTION_LIMIT) return false;
    for (uint8_t i = 0; i < config->function_count; i++) {
        if (config->functions[i].number >= THROTTLE_FUNCTION_COUNT || config->functions[i].label[0] == '\0') {
            return false;
        }
    }
    const bool lights_valid =
        config->lights_function == TRAIN_NO_FUNCTION || config->lights_function < THROTTLE_FUNCTION_COUNT;
    return lights_valid;
}

static bool train_schedule_valid(const TrainSchedule *const schedule) {
    return schedule->start_minute < TRAIN_MINUTES_PER_DAY
        && schedule->end_minute < TRAIN_MINUTES_PER_DAY
        && schedule->time_zone[0] != '\0';
}

bool train_config_valid(const TrainConfig *const config) {
    if (config->address > THROTTLE_ADDRESS_MAX) return false;
    if (config->cruise_speed > THROTTLE_SPEED_MAX || config->speed_limit > THROTTLE_SPEED_MAX) return false;
    if (config->zone_count == 0 || config->zone_count > TRAIN_ZONE_LIMIT) return false;
    for (uint8_t i = 0; i < config->zone_count; i++) {
        if (!train_zone_valid(&config->zones[i])) return false;
    }
    return train_sensors_unique(config) && train_functions_valid(config) && train_schedule_valid(&config->schedule);
}

void train_init(Train *const train, const TrainConfig *const config) {
    *train = (Train){
        .config = *config,
        .state = TRAIN_STOPPED,
        .mode = TRAIN_MODE_MANUAL,
        .zone = TRAIN_NO_ZONE,
        .message = TRAIN_MESSAGE_NONE,
        .minute = TRAIN_MINUTE_UNKNOWN,
        .lap_started_ms = TRAIN_NO_TIME,
        .last_lap_ms = TRAIN_NO_TIME,
    };
}

static bool train_zones_equal(const TrainConfig *const a, const TrainConfig *const b) {
    if (a->zone_count != b->zone_count) return false;
    for (uint8_t i = 0; i < a->zone_count; i++) {
        if (a->zones[i].sensor != b->zones[i].sensor) return false;
    }
    return true;
}

static uint8_t train_limited(const Train *const train, const uint8_t speed) {
    return speed < train->config.speed_limit ? speed : train->config.speed_limit;
}

static uint32_t train_lights_mask(const Train *const train) {
    const uint8_t lights = train->config.lights_function;
    return lights == TRAIN_NO_FUNCTION ? 0 : LOCONET_FUNCTION(lights);
}

static void train_halt(Train *const train, const TrainState state) {
    train->lap_started_ms = TRAIN_NO_TIME;
    train->state = state;
    train->speed = 0;
}

TrainOutput train_configure(Train *const train, const TrainConfig *const config) {
    const bool same_zones = train_zones_equal(&train->config, config);
    train->config = *config;
    train_halt(train, TRAIN_STOPPED);
    train->message = TRAIN_MESSAGE_NONE;
    if (!same_zones) train->zone = TRAIN_NO_ZONE;
    return train_changed();
}

uint8_t train_next_zone(const Train *const train, const uint8_t zone) {
    if (zone == TRAIN_NO_ZONE) return TRAIN_NO_ZONE;
    return zone >= train->config.zone_count ? 1 : (uint8_t)(zone + 1);
}

bool train_moving(const Train *const train) {
    return train->state == TRAIN_LOCATING || train->state == TRAIN_RUNNING || train->state == TRAIN_APPROACHING;
}

static const TrainZone *train_zone(const Train *const train, const uint8_t zone) {
    return &train->config.zones[zone - 1];
}

static int64_t train_lap_timeout_ms(const Train *const train) {
    int64_t total = 0;
    for (uint8_t i = 0; i < train->config.zone_count; i++) total += train->config.zones[i].timeout_s;
    return total * TRAIN_MS_PER_S;
}

static void train_run_on(Train *const train, const uint8_t speed, const int64_t now_ms) {
    train->state = TRAIN_RUNNING;
    train->speed = train_limited(train, speed);
    train->deadline_ms = now_ms + (int64_t)train_zone(train, train->zone)->timeout_s * TRAIN_MS_PER_S;
}

static void train_locate(Train *const train, const uint8_t speed, const int64_t now_ms) {
    train->state = TRAIN_LOCATING;
    train->speed = train_limited(train, speed);
    train->deadline_ms = now_ms + train_lap_timeout_ms(train);
}

static void train_move(Train *const train, const uint8_t speed, const int64_t now_ms) {
    if (train->zone == TRAIN_NO_ZONE) {
        train_locate(train, speed, now_ms);
    } else {
        train_run_on(train, speed, now_ms);
    }
}

static void train_arrive(Train *const train, const int64_t now_ms) {
    const TrainZone *const zone = train_zone(train, train->zone);
    if (train->mode == TRAIN_MODE_ATTRACT && zone->station) {
        train->state = TRAIN_APPROACHING;
        train->speed = train_limited(train, zone->approach_speed);
        train->deadline_ms = now_ms + (int64_t)zone->stop_delay_s * TRAIN_MS_PER_S;
        return;
    }
    const uint8_t speed = train->mode == TRAIN_MODE_ATTRACT ? train->config.cruise_speed : train->speed;
    train_run_on(train, speed, now_ms);
}

static bool train_has_station(const Train *const train) {
    for (uint8_t i = 0; i < train->config.zone_count; i++) {
        if (train->config.zones[i].station) return true;
    }
    return false;
}

static void train_park(Train *const train) {
    train_halt(train, train->state == TRAIN_STALLED ? TRAIN_STALLED : TRAIN_STOPPED);
    train->mode = TRAIN_MODE_MANUAL;
    if (train->finish_lights_off) train->functions &= ~train_lights_mask(train);
    train->finishing = false;
    train->finish_lights_off = false;
}

TrainOutput train_start(Train *const train) {
    train->finishing = false;
    train->mode = TRAIN_MODE_ATTRACT;
    train->state = TRAIN_STARTING;
    train->message = TRAIN_MESSAGE_NONE;
    train->functions |= train_lights_mask(train);
    train->acquire_requested = true;
    return train_changed();
}

TrainOutput train_finish(Train *const train, const bool lights_off) {
    train->finish_lights_off = lights_off;
    const bool heading_on =
        train->mode == TRAIN_MODE_ATTRACT
        && train_has_station(train)
        && (train->state == TRAIN_RUNNING || train->state == TRAIN_LOCATING || train->state == TRAIN_APPROACHING);
    if (heading_on) {
        train->finishing = true;
    } else {
        train_park(train);
    }
    return train_changed();
}

TrainOutput train_stop(Train *const train) {
    train->finishing = false;
    train_halt(train, TRAIN_STOPPED);
    train->mode = TRAIN_MODE_MANUAL;
    return train_changed();
}

TrainOutput train_drive(Train *const train, const TrainDriveRequest *const request) {
    train->functions = (train->functions & ~request->function_mask) | (request->functions & request->function_mask);
    train->acquire_requested = true;
    if (!request->set_speed) return train_changed();
    train->mode = TRAIN_MODE_MANUAL;
    train->message = TRAIN_MESSAGE_NONE;
    train->finishing = false;
    if (request->speed == 0) {
        train_halt(train, TRAIN_STOPPED);
    } else if (train_moving(train)) {
        train->speed = train_limited(train, request->speed);
    } else {
        train->state = TRAIN_STARTING;
        train->speed = train_limited(train, request->speed);
    }
    return train_changed();
}

int64_t train_departs_in_ms(const Train *const train, const int64_t now_ms) {
    if (train->state != TRAIN_DWELLING) return -1;
    const int64_t remaining = train->deadline_ms - now_ms;
    return remaining > 0 ? remaining : 0;
}

static int train_zone_for_sensor(const Train *const train, const uint16_t address) {
    for (uint8_t i = 0; i < train->config.zone_count; i++) {
        if (train->config.zones[i].sensor == address) return i + 1;
    }
    return TRAIN_NO_ZONE;
}

static void train_note_skip(Train *const train, const uint8_t previous, const uint8_t zone) {
    const uint8_t expected = train_next_zone(train, previous);
    if (previous == TRAIN_NO_ZONE || expected == zone || !train_moving(train)) return;
    train->message = TRAIN_MESSAGE_ZONE_SKIPPED;
    train->message_zone = expected;
}

static void train_count_lap(Train *const train, const int64_t now_ms) {
    train->laps++;
    if (train->lap_started_ms != TRAIN_NO_TIME) train->last_lap_ms = now_ms - train->lap_started_ms;
    train->lap_started_ms = now_ms;
}

TrainOutput train_sensor(Train *const train, const uint16_t address, const bool on, const int64_t now_ms) {
    const int zone = train_zone_for_sensor(train, address);
    if (!on || zone == TRAIN_NO_ZONE || zone == train->zone) return train_unchanged();
    const uint8_t previous = train->zone;
    train_note_skip(train, previous, (uint8_t)zone);
    train->zone = (uint8_t)zone;
    if (zone == 1 && previous != TRAIN_NO_ZONE) train_count_lap(train, now_ms);
    if (train_moving(train)) train_arrive(train, now_ms);
    return train_changed();
}

static void train_stall(Train *const train) {
    train->finishing = false;
    const bool locating = train->state == TRAIN_LOCATING;
    train_halt(train, TRAIN_STALLED);
    train->message = locating ? TRAIN_MESSAGE_NOT_FOUND : TRAIN_MESSAGE_STALLED;
    train->message_zone = train_next_zone(train, train->zone);
}

static bool train_tick_timers(Train *const train, const int64_t now_ms) {
    if (now_ms < train->deadline_ms) return false;
    switch (train->state) {
    case TRAIN_APPROACHING:
        if (train->finishing) {
            train_park(train);
            return true;
        }
        train->state = TRAIN_DWELLING;
        train->speed = 0;
        train->deadline_ms = now_ms + (int64_t)train_zone(train, train->zone)->dwell_s * TRAIN_MS_PER_S;
        return true;
    case TRAIN_DWELLING:
        train_run_on(train, train->config.cruise_speed, now_ms);
        return true;
    case TRAIN_RUNNING:
    case TRAIN_LOCATING:
        train_stall(train);
        return true;
    default:
        return false;
    }
}

static bool train_tick_link(Train *const train, const TrainLink link, const int64_t now_ms, TrainOutput *const out) {
    if (train->acquire_requested) {
        train->acquire_requested = false;
        out->acquire = !link.held;
        return false;
    }
    const bool lost = train->was_held && !link.held && !link.acquiring;
    train->was_held = link.held;
    if (train->state == TRAIN_STARTING && link.held) {
        train_move(train, train->mode == TRAIN_MODE_ATTRACT ? train->config.cruise_speed : train->speed, now_ms);
        return true;
    }
    if (train->state == TRAIN_STARTING && link.failed) {
        train_halt(train, TRAIN_STOPPED);
        train->message = TRAIN_MESSAGE_NO_CONTROL;
        return true;
    }
    if (lost && (train_moving(train) || train->state == TRAIN_DWELLING)) {
        train_halt(train, TRAIN_STOPPED);
        train->message = TRAIN_MESSAGE_TAKEN_OVER;
        return true;
    }
    return false;
}

static void train_tick_drive(Train *const train, const TrainLink link, TrainOutput *const out) {
    if (!link.held) {
        train->sent = false;
        return;
    }
    const bool differs = !train->sent || train->sent_speed != train->speed || train->sent_functions != train->functions;
    if (!differs) return;
    out->drive = true;
    out->speed = train->speed;
    out->functions = train->functions;
    train->sent = true;
    train->sent_speed = train->speed;
    train->sent_functions = train->functions;
}

bool train_schedule_contains(const TrainSchedule *const schedule, const int minute) {
    if (schedule->start_minute <= schedule->end_minute) {
        return minute >= schedule->start_minute && minute < schedule->end_minute;
    }
    return minute >= schedule->start_minute || minute < schedule->end_minute;
}

static void train_show_ends(Train *const train) {
    train_finish(train, true);
}

static bool train_tick_schedule(Train *const train, const int minute) {
    const bool minute_changed = minute != train->minute;
    train->minute = (int16_t)minute;
    const bool known = train->config.schedule.enabled && minute != TRAIN_MINUTE_UNKNOWN;
    const bool active = known && train_schedule_contains(&train->config.schedule, minute);
    const bool starts = known && train->show_known && active && !train->show_active;
    const bool ends = known && train->show_known && !active && train->show_active;
    train->show_known = known;
    train->show_active = active;
    if (starts && train->state != TRAIN_STALLED) train_start(train);
    if (ends) train_show_ends(train);
    return minute_changed || starts || ends;
}

static void train_tick_running_time(Train *const train, const int64_t now_ms) {
    if (train->sent && train->sent_speed > 0 && train->last_tick_ms > 0) {
        train->running_ms += now_ms - train->last_tick_ms;
    }
    train->last_tick_ms = now_ms;
}

TrainOutput train_tick(Train *const train, const int64_t now_ms, const int minute, const TrainLink link) {
    TrainOutput out = train_unchanged();
    train_tick_running_time(train, now_ms);
    out.changed |= train_tick_schedule(train, minute);
    out.changed |= train_tick_link(train, link, now_ms, &out);
    out.changed |= train_tick_timers(train, now_ms);
    train_tick_drive(train, link, &out);
    return out;
}
