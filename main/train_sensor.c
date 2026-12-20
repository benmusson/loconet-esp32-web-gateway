/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "train.h"

#include "train_motion.h"
#include "train_route.h"

#define TRAIN_AVERAGE_WEIGHT 4

typedef enum TrainEntry {
    TRAIN_ENTRY_FIRST = 0,
    TRAIN_ENTRY_NEXT,
    TRAIN_ENTRY_PAST_TAIL,
    TRAIN_ENTRY_OUT_OF_ORDER,
} TrainEntry;

static uint8_t train_zone_for_sensor(const Train *const train, const uint16_t address) {
    for (uint8_t i = 0; i < train_zone_count(&train->config); i++) {
        if (train->config.zones[i].sensor == address) return (uint8_t)(i + 1);
    }
    return TRAIN_NO_ZONE;
}

static TrainEntry train_classify_entry(const Train *const train, const uint8_t zone) {
    if (train->zone == TRAIN_NO_ZONE) return TRAIN_ENTRY_FIRST;
    const uint8_t next = train_next_zone(train, train->zone);
    if (zone == next) return TRAIN_ENTRY_NEXT;
    if (zone == train_next_zone(train, next)) return TRAIN_ENTRY_PAST_TAIL;
    return TRAIN_ENTRY_OUT_OF_ORDER;
}

static int64_t train_average(const int64_t average, const int64_t sample) {
    if (average == TRAIN_NO_TIME) return sample;
    return (average * (TRAIN_AVERAGE_WEIGHT - 1) + sample) / TRAIN_AVERAGE_WEIGHT;
}

static void train_time_crossing(Train *const train, const int64_t now_ms) {
    TrainZoneStats *const stats = &train->zone_stats[train->zone - 1];
    if (!train->crossing_valid || stats->entered_ms == TRAIN_NO_TIME) return;
    const uint8_t regular = train_pace_speed(&train->config, TRAIN_PACE_REGULAR);
    const int64_t crossing_ms = train_scale_ms(now_ms - stats->entered_ms, train->speed, regular);
    stats->last_ms = crossing_ms;
    stats->average_ms = train_average(stats->average_ms, crossing_ms);
}

static void train_report_skip(Train *const train) {
    if (!train_moving(train)) return;
    train->message = TRAIN_MESSAGE_ZONE_SKIPPED;
    train->message_zone = train_next_zone(train, train->zone);
}

static void train_note_entry(Train *const train, const uint8_t zone, const int64_t now_ms) {
    const TrainEntry entry = train_classify_entry(train, zone);
    if (entry == TRAIN_ENTRY_NEXT) train_time_crossing(train, now_ms);
    if (entry == TRAIN_ENTRY_OUT_OF_ORDER) train_report_skip(train);
}

TrainOutput train_sensor(Train *const train, const uint16_t address, const bool on, const int64_t now_ms) {
    const uint8_t zone = train_zone_for_sensor(train, address);
    if (!on || zone == TRAIN_NO_ZONE || zone == train->zone) {
        const TrainOutput unchanged = {.changed = false};
        return unchanged;
    }
    train_note_entry(train, zone, now_ms);
    train->zone_stats[zone - 1].entered_ms = now_ms;
    train->zone = zone;
    if (train_moving(train)) train_enter_zone(train, now_ms);
    train->crossing_valid = train_moving(train);
    const TrainOutput changed = {.changed = true};
    return changed;
}
