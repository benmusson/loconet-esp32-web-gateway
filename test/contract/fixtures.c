/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "json_event.h"
#include "json_layout.h"
#include "json_packet.h"
#include "json_status.h"
#include "json_throttle.h"
#include "json_train.h"

static GatewayState state;

static void apply(const LocoNetMessageRaw *const message, const int64_t now_ms) {
    ThrottleOutbox outbox = {.count = 0};
    layout_apply(&state.layout, message, now_ms);
    throttle_table_message(&state.throttles, message, now_ms, &outbox);
    packets_add(&state.packets, message, now_ms);
}

static void build_layout(void) {
    TrainConfig train;
    train_default_config(&train);
    gateway_state_init(&state, 0x1234, &train, false, 7);
    LocoNetMessageRaw message;
    loconet_message_power_on_encode(&message);
    apply(&message, 5);
    const LocoNetMessageSwitchRequest switch_request = {
        .address = 12,
        .direction = LOCONET_SWITCH_DIRECTION_THROWN,
        .output = LOCONET_SWITCH_OUTPUT_ON,
    };
    loconet_message_switch_request_encode(&switch_request, &message);
    apply(&message, 10);
    const LocoNetMessageInputReport input = {
        .address = 2048,
        .source = LOCONET_INPUT_SOURCE_SWITCH,
        .state = LOCONET_INPUT_STATE_ON,
    };
    loconet_message_input_report_encode(&input, &message);
    apply(&message, 20);
    const LocoNetMessageSlotData slot = {
        .slot = 3,
        .status = {.activity = LOCONET_SLOT_ACTIVITY_IN_USE, .speed_steps = LOCONET_SPEED_STEPS_28_TRINARY},
        .address = 1234,
        .speed = 40,
        .direction = LOCONET_DIRECTION_REVERSE,
        .functions = LOCONET_FUNCTION(0) | LOCONET_FUNCTION(8),
        .track = {.power = true, .running = true, .loconet_1_1 = true},
        .throttle_id = 0x1234,
    };
    loconet_message_slot_data_read_encode(&slot, &message);
    apply(&message, 30);
    const LocoNetMessageLocoF912 f912 = {.slot = 3, .functions = LOCONET_FUNCTION(11)};
    loconet_message_loco_f912_encode(&f912, &message);
    apply(&message, 40);
    const LocoNetMessageImmediatePacket immediate = {.packet = {0x03, 0xA1}, .size = 2, .repeat = 4};
    loconet_message_immediate_packet_encode(&immediate, &message);
    apply(&message, 50);
    const uint8_t unknown[] = {0xD0, 0x01, 0x02, 0x03, 0x04};
    message = (LocoNetMessageRaw){.size = sizeof(unknown)};
    memcpy(message.data, unknown, sizeof(unknown));
    loconet_message_raw_seal(&message);
    apply(&message, 60);
}

static void build_throttles(void) {
    ThrottleOutbox outbox = {.count = 0};
    Throttle *requesting;
    throttle_acquire(&state.throttles, 3, false, 0, &outbox, &requesting);
    Throttle *in_use;
    throttle_acquire(&state.throttles, 1234, false, 0, &outbox, &in_use);
    *in_use = (Throttle){
        .active = true,
        .address = 1234,
        .state = THROTTLE_IN_USE,
        .slot = state.layout.slots[3].data,
        .speed = 126,
        .direction = LOCONET_DIRECTION_REVERSE,
        .functions = LOCONET_FUNCTION(0) | LOCONET_FUNCTION(28),
    };
    Throttle *failed;
    throttle_acquire(&state.throttles, 0, false, 0, &outbox, &failed);
    *failed = (Throttle){
        .active = true,
        .address = 0,
        .state = THROTTLE_FAILED,
        .error = THROTTLE_ERROR_NO_FREE_SLOT,
        .direction = LOCONET_DIRECTION_FORWARD,
    };
}

static Status example_status(void) {
    const StatusFirmware firmware = {.version = "1.0.0", .idf = "v5.5.1", .built = "Dec 20 2026 12:00:00"};
    const StatusSystem system = {
        .uptime_ms = 123456,
        .free_heap = 150000,
        .min_free_heap = 120000,
        .reset_reason = "power_on",
        .partition = "ota_0",
        .ota_state = "valid",
        .crash_dump = false,
        .time = "2026-12-20T17:05:00",
    };
    const StatusStation station = {
        .configured = true,
        .connected = true,
        .ssid = "layout",
        .ip = "192.168.1.50",
        .rssi = -61,
    };
    const StatusAccessPoint access_point = {.active = false};
    const StatusNetwork network = {.hostname = "loconet-gw", .station = station, .access_point = access_point};
    const StatusLocoNet loconet = {.throttle_id = 0x1234, .last_packet_ms = LAYOUT_NEVER};
    const Status status = {
        .firmware = firmware,
        .system = system,
        .network = network,
        .loconet = loconet,
        .clients = 2,
    };
    return status;
}

static cJSON *one(cJSON *const item) {
    cJSON *const array = cJSON_CreateArray();
    cJSON_AddItemToArray(array, item);
    return array;
}

static cJSON *events(const Status *const status) {
    cJSON *const array = cJSON_CreateArray();
    cJSON_AddItemToArray(array, json_event("packet", "packet", json_packet(packets_at(&state.packets, 1))));
    cJSON_AddItemToArray(array, json_transmit(&packets_at(&state.packets, 0)->message, LOCONET_TRANSMIT_NO_ECHO, 80));
    cJSON_AddItemToArray(array, json_event("power", "power", json_power(&state.layout.power)));
    cJSON_AddItemToArray(array, json_event("slot", "slot", json_slot(&state.layout.slots[3])));
    cJSON_AddItemToArray(array, json_event("switch", "switch", json_switch(&state.layout.switches[0])));
    cJSON_AddItemToArray(array, json_event("sensor", "sensor", json_sensor(&state.layout.sensors[0])));
    cJSON_AddItemToArray(array, json_event("throttle", "throttle", json_throttle(&state.throttles.throttles[0])));
    cJSON_AddItemToArray(array, json_event("status", "status", json_status(status)));
    cJSON_AddItemToArray(array, json_event("train", "train", json_train_status(&state.train, 80)));
    return array;
}

#define FIXTURE_MINUTE (17 * 60 + 5)
#define FIXTURE_CROSSING_MS 8000
#define FIXTURE_STEP_LIMIT 64

static const TrainLink fixture_held = {.held = true};

static Train fixture_train(const uint8_t reverse_percent, const int64_t now_ms) {
    TrainConfig config = state.train.config;
    config.timetable.reverse_percent = reverse_percent;
    config.hours.enabled = true;
    Train train;
    train_init(&train, &config, 7);
    train_tick(&train, now_ms, FIXTURE_MINUTE, fixture_held);
    return train;
}

static void start_at(Train *const train, const uint8_t zone, const int64_t now_ms) {
    train_sensor(train, train->config.zones[zone - 1].sensor, true, now_ms);
    train_start(train);
    train_tick(train, now_ms, FIXTURE_MINUTE, fixture_held);
    train_tick(train, now_ms, FIXTURE_MINUTE, fixture_held);
}

static bool waiting(const Train *const train) {
    const bool stopping = train->state == TRAIN_ARRIVING && train->zone == train->plan[0].to;
    return stopping || train->state == TRAIN_BOARDING;
}

static int64_t step(Train *const train, const int64_t now_ms) {
    if (waiting(train)) {
        const int64_t deadline_ms = train->deadline_ms > now_ms ? train->deadline_ms : now_ms;
        train_tick(train, deadline_ms, FIXTURE_MINUTE, fixture_held);
        return deadline_ms;
    }
    const int64_t entered_ms = now_ms + FIXTURE_CROSSING_MS;
    const uint8_t next = train_next_zone(train, train->zone);
    train_sensor(train, train->config.zones[next - 1].sensor, true, entered_ms);
    return entered_ms;
}

static int64_t run_until(Train *const train, const TrainState goal, int64_t now_ms) {
    for (int i = 0; i < FIXTURE_STEP_LIMIT && train->state != goal; i++) now_ms = step(train, now_ms);
    return now_ms;
}

static int64_t run_steps(Train *const train, const int steps, int64_t now_ms) {
    for (int i = 0; i < steps; i++) now_ms = step(train, now_ms);
    return now_ms;
}

static cJSON *train_statuses(void) {
    cJSON *const array = cJSON_CreateArray();
    cJSON_AddItemToArray(array, json_train_status(&state.train, 40000));
    Train forward = fixture_train(0, 1000);
    start_at(&forward, 4, 1000);
    int64_t now_ms = run_steps(&forward, 12, 1000);
    cJSON_AddItemToArray(array, json_train_status(&forward, now_ms + 2000));
    now_ms = run_until(&forward, TRAIN_ARRIVING, now_ms);
    cJSON_AddItemToArray(array, json_train_status(&forward, now_ms + 1000));
    now_ms = run_until(&forward, TRAIN_BOARDING, now_ms);
    cJSON_AddItemToArray(array, json_train_status(&forward, forward.deadline_ms - 9000));
    Train reverse = fixture_train(100, 1000);
    start_at(&reverse, 2, 1000);
    now_ms = run_steps(&reverse, 2, 1000);
    cJSON_AddItemToArray(array, json_train_status(&reverse, now_ms + 500));
    train_finish(&reverse, true, now_ms + 500);
    cJSON_AddItemToArray(array, json_train_status(&reverse, now_ms + 500));
    train_tick(&reverse, now_ms + 600000, FIXTURE_MINUTE, fixture_held);
    cJSON_AddItemToArray(array, json_train_status(&reverse, now_ms + 600000));
    return array;
}

static cJSON *train_settings(void) {
    cJSON *const array = cJSON_CreateArray();
    cJSON_AddItemToArray(array, json_train_settings(false, &state.train.config));
    TrainConfig config = state.train.config;
    config.timetable = (TrainTimetable){
        .regular_speed = 35,
        .leisurely_speed = 20,
        .express_speed = 70,
        .dwell_min_s = 0,
        .dwell_max_s = 3600,
        .reverse_percent = 100,
        .extra_laps_percent = 0,
        .extra_laps_max = 3,
        .pace_percent = 100,
    };
    config.hours = (TrainHours){.enabled = true, .open_minute = 22 * 60, .close_minute = 90, .time_zone = "CST6CDT"};
    config.lights_function = TRAIN_NO_FUNCTION;
    config.zone_count = 4;
    cJSON_AddItemToArray(array, json_train_settings(true, &config));
    return array;
}

int main(void) {
    build_layout();
    build_throttles();
    const Status status = example_status();
    cJSON *const fixtures = cJSON_CreateObject();
    cJSON_AddItemToObject(fixtures, "Power", one(json_power(&state.layout.power)));
    cJSON_AddItemToObject(fixtures, "Slot", json_slots(&state.layout));
    cJSON_AddItemToObject(fixtures, "Switch", one(json_switch(&state.layout.switches[0])));
    cJSON_AddItemToObject(fixtures, "Sensor", one(json_sensor(&state.layout.sensors[0])));
    cJSON_AddItemToObject(fixtures, "Throttle", json_throttles(&state.throttles));
    cJSON_AddItemToObject(fixtures, "Packet", json_packets(&state.packets));
    cJSON_AddItemToObject(fixtures, "Status", one(json_status(&status)));
    cJSON_AddItemToObject(fixtures, "TrainStatus", train_statuses());
    cJSON_AddItemToObject(fixtures, "TrainSettings", train_settings());
    cJSON_AddItemToObject(fixtures, "Snapshot", one(json_snapshot(&state, &status, 70)));
    cJSON_AddItemToObject(fixtures, "Event", events(&status));
    char *const text = cJSON_Print(fixtures);
    puts(text);
    free(text);
    cJSON_Delete(fixtures);
    return 0;
}
