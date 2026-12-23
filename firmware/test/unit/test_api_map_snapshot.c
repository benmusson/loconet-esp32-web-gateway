/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "api_map_snapshot.h"
#include "api_map_train.h"
#include "json_codec.h"
#include "messages.h"
#include "test.h"

#define SNAPSHOT_TS_MS 70

static GatewayState state;
static ApiStatus status;
static int lock_depth;
static int lock_takes;
static bool lock_nested;

static void count_take(void) {
    lock_nested = lock_nested || lock_depth != 0;
    lock_depth++;
    lock_takes++;
}

static void count_give(void) {
    lock_depth--;
}

static const ApiMapLock counting_lock = {.take = count_take, .give = count_give};

static void apply(const LocoNetMessageRaw *const message, const int64_t now_ms) {
    ThrottleOutbox outbox = {.count = 0};
    layout_apply(&state.layout, message, now_ms);
    throttle_table_message(&state.throttles, message, now_ms, &outbox);
    packets_add(&state.packets, message, now_ms);
}

static void build_state(void) {
    TrainConfig train;
    train_default_config(&train);
    gateway_state_init(&state, 0x1234, &train, 7);
    LocoNetMessageRaw message = message_power_on();
    apply(&message, 5);
    for (uint16_t address = 1; address <= 40; address++) {
        message = message_switch_request(
            address,
            address % 2 ? LOCONET_SWITCH_DIRECTION_THROWN : LOCONET_SWITCH_DIRECTION_CLOSED
        );
        apply(&message, 10 + address);
    }
    for (uint16_t address = 100; address < 130; address++) {
        const LocoNetMessageInputReport input = {
            .address = address,
            .source = LOCONET_INPUT_SOURCE_AUX,
            .state = address % 3 ? LOCONET_INPUT_STATE_ON : LOCONET_INPUT_STATE_OFF,
        };
        loconet_message_input_report_encode(&input, &message);
        apply(&message, 60 + address);
    }
    for (uint8_t slot = 1; slot <= 20; slot += 3) {
        message = message_slot_read(&(LocoNetMessageSlotData){.slot = slot, .address = 1000 + slot, .speed = slot});
        apply(&message, 200 + slot);
    }
    status = (ApiStatus){.clients = 2};
}

static void read_status(ApiStatus *const out) {
    *out = status;
}

static void read_lights(ApiLightsStatus *const out) {
    *out = (ApiLightsStatus){0};
}

static void release(void *const block) {
    free(block);
}

typedef struct WholeCursors {
    ApiMapLayoutCursor slots;
    ApiMapLayoutCursor switches;
    ApiMapLayoutCursor sensors;
    ApiMapThrottleCursor throttles;
    ApiMapPacketCursor packets;
} WholeCursors;

typedef struct WholeSnapshot {
    WholeCursors cursors;
    ApiSnapshot snapshot;
} WholeSnapshot;

static void whole_copy(const GatewayState *const copy, WholeSnapshot *const out) {
    ApiSnapshot *const snapshot = &out->snapshot;
    *snapshot = (ApiSnapshot){
        .ts = SNAPSHOT_TS_MS,
        .status = status,
        .slots = api_map_slots(&out->cursors.slots, &copy->layout, NULL),
        .switches = api_map_switches(&out->cursors.switches, &copy->layout, NULL),
        .sensors = api_map_sensors(&out->cursors.sensors, &copy->layout, NULL),
        .throttles = api_map_throttles(&out->cursors.throttles, &copy->throttles, NULL),
        .packets = api_map_packets(&out->cursors.packets, &copy->packets, NULL),
    };
    api_map_power(&copy->layout.power, &snapshot->power);
    api_map_train_status(&copy->train, SNAPSHOT_TS_MS, &snapshot->train);
    read_lights(&snapshot->lights);
}

static char *printed(const cJSON *const json) {
    return cJSON_PrintUnformatted(json);
}

static void the_snapshot_a_piece_at_a_time_matches_a_whole_copy(void) {
    build_state();
    static GatewayState copy;
    copy = state;
    static WholeSnapshot whole;
    whole_copy(&copy, &whole);
    cJSON *const expected = json_of(&api_snapshot_codec, &whole.snapshot);
    const ApiMapSnapshotSource source = {
        .state = &state,
        .lock = &counting_lock,
        .ts_ms = SNAPSHOT_TS_MS,
        .status = read_status,
        .lights = read_lights,
        .allocate = malloc,
        .release = release,
    };
    lock_depth = lock_takes = 0;
    lock_nested = false;
    cJSON *const actual = json_written(api_map_snapshot_write, &source);
    char *const expected_text = printed(expected);
    char *const actual_text = printed(actual);
    TEST_ASSERT(strcmp(expected_text, actual_text) == 0);
    TEST_ASSERT(lock_depth == 0 && !lock_nested);
    TEST_ASSERT(lock_takes > 40 + 30);
    free(expected_text);
    free(actual_text);
    cJSON_Delete(expected);
    cJSON_Delete(actual);
}

static void a_locked_list_matches_the_table_and_holds_the_lock_an_entry_at_a_time(void) {
    build_state();
    ApiMapLayoutCursor plain_cursor;
    ApiMapLayoutCursor locked_cursor;
    const ApiSwitchList plain = api_map_switches(&plain_cursor, &state.layout, NULL);
    const ApiSwitchList locked = api_map_switches(&locked_cursor, &state.layout, &counting_lock);
    cJSON *const expected = json_written(api_switch_list_write, &plain);
    lock_depth = lock_takes = 0;
    lock_nested = false;
    cJSON *const actual = json_written(api_switch_list_write, &locked);
    TEST_ASSERT(cJSON_Compare(expected, actual, true));
    TEST_ASSERT(cJSON_GetArraySize(actual) == 40);
    TEST_ASSERT(lock_takes == 41 && lock_depth == 0 && !lock_nested);
    cJSON_Delete(expected);
    cJSON_Delete(actual);
}

static const Test tests[] = {
    {.name = "the snapshot a piece at a time matches a whole copy",
     .run = the_snapshot_a_piece_at_a_time_matches_a_whole_copy},
    {.name = "a locked list matches the table and holds the lock an entry at a time",
     .run = a_locked_list_matches_the_table_and_holds_the_lock_an_entry_at_a_time},
};

const TestSuite api_map_snapshot_tests = {.name = "api_map_snapshot", .tests = tests, .count = TEST_COUNT(tests)};
