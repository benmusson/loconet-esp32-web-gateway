/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "api_map_snapshot.h"
#include "api_map_train.h"
#include "json_codec.h"
#include "lights.h"
#include "messages.h"
#include "train_harness.h"
#include "train_learn.h"
#include "wled_effects.h"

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
    loop_zones(&train);
    gateway_state_init(&state, 0x1234, &train, 7);
    LocoNetMessageRaw message = message_power_on();
    apply(&message, 5);
    message = message_switch_request(12, LOCONET_SWITCH_DIRECTION_THROWN);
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
    message = message_slot_read(&slot);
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

static ApiStatus example_status(void) {
    const ApiStatusFirmware firmware = {.version = "1.0.0", .idf = "v5.5.1", .built = "Dec 20 2026 12:00:00"};
    const ApiStatusSystem system = {
        .uptime_ms = 123456,
        .free_heap = 150000,
        .min_free_heap = 120000,
        .reset_reason = "power_on",
        .partition = "ota_0",
        .ota_state = API_STATUS_SYSTEM_OTA_STATE_VALID,
        .crash_dump = false,
        .has_time = true,
        .time = "2026-12-20T17:05:00",
        .clock = API_CLOCK_SOURCE_NETWORK,
    };
    const ApiStatusNetworkStation station = {
        .configured = true,
        .connected = true,
        .ssid = "layout",
        .ip = "192.168.1.50",
        .rssi = -61,
    };
    const ApiStatusNetworkAccessPoint access_point = {.active = false};
    const ApiStatusNetwork network = {.hostname = "loconet-gw", .station = station, .access_point = access_point};
    const ApiStatusLoconet loconet = {.throttle_id = 0x1234, .has_last_packet_ms = false};
    const ApiStatus status = {
        .firmware = firmware,
        .system = system,
        .network = network,
        .loconet = loconet,
        .clients = 2,
    };
    return status;
}

static cJSON *errors(void) {
    cJSON *const list = cJSON_CreateArray();
    for (int code = 0; code < API_ERROR_CODE_COUNT; code++) {
        const ApiErrorBody body = {.error = {.code = (ApiErrorCode)code, .message = "Not possible now"}};
        cJSON_AddItemToArray(list, json_of(&api_error_body_codec, &body));
    }
    return list;
}

static cJSON *one(cJSON *const item) {
    cJSON *const array = cJSON_CreateArray();
    cJSON_AddItemToArray(array, item);
    return array;
}

static cJSON *power_json(const LayoutPower *const power) {
    ApiPower wire;
    api_map_power(power, &wire);
    return json_of(&api_power_codec, &wire);
}

static cJSON *switch_json(const LayoutSwitch *const switch_) {
    ApiSwitch wire;
    api_map_switch(switch_, &wire);
    return json_of(&api_switch_codec, &wire);
}

static cJSON *sensor_json(const LayoutSensor *const sensor) {
    ApiSensor wire;
    api_map_sensor(sensor, &wire);
    return json_of(&api_sensor_codec, &wire);
}

static cJSON *train_json(const Train *const train, const int64_t now_ms) {
    ApiTrainStatus wire;
    api_map_train_status(train, now_ms, &wire);
    return json_of(&api_train_status_codec, &wire);
}

static cJSON *settings_json(const bool saved, const TrainConfig *const config) {
    const ApiTrainSettings settings = {.saved = saved, .config = *config};
    return json_of(&api_train_settings_codec, &settings);
}

static void add_event(cJSON *const array, const ApiEvent *const event) {
    cJSON_AddItemToArray(array, json_written(api_event_write, event));
}

static void add_layout_events(cJSON *const array) {
    ApiEvent event = {.type = API_EVENT_POWER};
    api_map_power(&state.layout.power, &event.as.power.power);
    add_event(array, &event);
    event.type = API_EVENT_SLOT;
    api_map_slot(&state.layout.slots[3], &event.as.slot.slot);
    add_event(array, &event);
    event.type = API_EVENT_SWITCH;
    api_map_switch(&state.layout.switches[0], &event.as.switch_.switch_);
    add_event(array, &event);
    event.type = API_EVENT_SENSOR;
    api_map_sensor(&state.layout.sensors[0], &event.as.sensor.sensor);
    add_event(array, &event);
}

static cJSON *performance_json(void) {
    static ApiPerformance performance;
    performance = (ApiPerformance){
        .uptime_us = 3600000000,
        .heap =
            {{.name = API_HEAP_REGION_NAME_INTERNAL,
              .total = 280000,
              .free = 116500,
              .min_free = 46700,
              .largest_block = 102400}},
        .heap_count = 1,
        .holders = {{.tag = "village", .current = 10724, .peak = 21448}},
        .holders_count = 1,
        .holder_overhead = 8,
        .tasks = {{.name = "gateway", .core = -1, .stack_size = 7168, .min_free_stack = 4464, .run_time_us = 912345}},
        .tasks_count = 1,
        .timings = {{.name = "gateway_tick", .count = 180000, .total_us = 5400000, .max_us = 812}},
        .timings_count = 1,
        .app = {.partition = "ota_0", .size = 4194304, .used = 1786224},
        .nvs = {{.partition = "village", .used_entries = 300, .free_entries = 1590, .total_entries = 2016}},
        .nvs_count = 1,
    };
    return json_of(&api_performance_codec, &performance);
}

static cJSON *events(const ApiStatus *const status) {
    cJSON *const array = cJSON_CreateArray();
    Packet packet;
    Packet first;
    packets_at(&state.packets, 1, &packet);
    packets_at(&state.packets, 0, &first);
    ApiEvent event = {.type = API_EVENT_PACKET};
    api_map_packet(&packet.message, packet.ts_ms, &event.as.packet.packet);
    add_event(array, &event);
    event.type = API_EVENT_TRANSMIT;
    api_map_transmit(&first.message, LOCONET_TRANSMIT_NO_ECHO, 80, &event.as.transmit);
    add_event(array, &event);
    add_layout_events(array);
    event.type = API_EVENT_THROTTLE;
    api_map_throttle(&state.throttles.throttles[0], &event.as.throttle.throttle);
    add_event(array, &event);
    event.type = API_EVENT_STATUS;
    event.as.status.status = *status;
    add_event(array, &event);
    event.type = API_EVENT_TRAIN;
    api_map_train_status(&state.train, 80, &event.as.train.train);
    add_event(array, &event);
    return array;
}

static void add_lists(cJSON *const fixtures) {
    ApiMapLayoutCursor slot_cursor;
    ApiMapThrottleCursor throttle_cursor;
    ApiMapPacketCursor packet_cursor;
    const ApiSlotList slots = api_map_slots(&slot_cursor, &state.layout, NULL);
    const ApiThrottleList throttles = api_map_throttles(&throttle_cursor, &state.throttles, NULL);
    const ApiPacketList packets = api_map_packets(&packet_cursor, &state.packets, NULL);
    cJSON_AddItemToObject(fixtures, "Slot", json_written(api_slot_list_write, &slots));
    cJSON_AddItemToObject(fixtures, "Throttle", json_written(api_throttle_list_write, &throttles));
    cJSON_AddItemToObject(fixtures, "Packet", json_written(api_packet_list_write, &packets));
}

static const ApiStatus *snapshot_status;

static void read_snapshot_status(ApiStatus *const out) {
    *out = *snapshot_status;
}

static void read_no_lights(ApiLightsStatus *const out) {
    *out = (ApiLightsStatus){0};
}

static void release_piece(void *const block) {
    free(block);
}

static cJSON *snapshot_json(const ApiStatus *const status) {
    snapshot_status = status;
    const ApiMapSnapshotSource source = {
        .state = &state,
        .lock = NULL,
        .ts_ms = 70,
        .status = read_snapshot_status,
        .lights = read_no_lights,
        .allocate = malloc,
        .release = release_piece,
    };
    return json_written(api_map_snapshot_write, &source);
}

#define FIXTURE_MINUTE (4 * 24 * 60 + 17 * 60 + 5)
#define FIXTURE_CROSSING_MS 8000
#define FIXTURE_STEP_LIMIT 64

static const TrainLink fixture_held = {.held = true};

static Train fixture_train(const uint8_t reverse_percent, const int64_t now_ms) {
    TrainConfig config = state.train.config;
    config.timetable.reverse_percent = reverse_percent;
    config.schedule.enabled = true;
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
    cJSON_AddItemToArray(array, train_json(&state.train, 40000));
    Train forward = fixture_train(0, 1000);
    start_at(&forward, 4, 1000);
    int64_t now_ms = run_steps(&forward, 12, 1000);
    cJSON_AddItemToArray(array, train_json(&forward, now_ms + 2000));
    now_ms = run_until(&forward, TRAIN_ARRIVING, now_ms);
    cJSON_AddItemToArray(array, train_json(&forward, now_ms + 1000));
    now_ms = run_until(&forward, TRAIN_BOARDING, now_ms);
    cJSON_AddItemToArray(array, train_json(&forward, forward.deadline_ms - 9000));
    Train reverse = fixture_train(100, 1000);
    start_at(&reverse, 2, 1000);
    now_ms = run_steps(&reverse, 2, 1000);
    cJSON_AddItemToArray(array, train_json(&reverse, now_ms + 500));
    train_finish(&reverse, true, now_ms + 500);
    cJSON_AddItemToArray(array, train_json(&reverse, now_ms + 500));
    train_tick(&reverse, now_ms + 600000, FIXTURE_MINUTE, fixture_held);
    cJSON_AddItemToArray(array, train_json(&reverse, now_ms + 600000));
    Train inactive = fixture_train(0, 1000);
    train_tick(&inactive, 2000, FIXTURE_MINUTE + 5 * 60, fixture_held);
    cJSON_AddItemToArray(array, train_json(&inactive, 2000));
    Train unset = fixture_train(0, 1000);
    train_tick(&unset, 2000, TRAIN_MINUTE_UNKNOWN, fixture_held);
    cJSON_AddItemToArray(array, train_json(&unset, 2000));
    return array;
}

static cJSON *learn_json(const TrainLearn *const learn) {
    ApiTrainLearn wire;
    api_map_train_learn(learn, &wire);
    return json_of(&api_train_learn_codec, &wire);
}

static cJSON *train_learns(void) {
    cJSON *const array = cJSON_CreateArray();
    TrainLearn learn;
    train_learn_init(&learn);
    cJSON_AddItemToArray(array, learn_json(&learn));
    train_learn_begin(&learn, 30000, 0);
    const uint16_t loop[] = {5, 6, 7, 5, 6, 7};
    for (uint8_t i = 0; i < 6; i++) {
        train_learn_sensor(&learn, loop[i], true, 1000 * (i + 1));
        if (i > 0) train_learn_sensor(&learn, loop[i - 1], false, 1000 * (i + 1) + 200);
    }
    cJSON_AddItemToArray(array, learn_json(&learn));
    train_learn_sensor(&learn, 5, true, 7000);
    cJSON_AddItemToArray(array, learn_json(&learn));
    train_learn_expire(&learn, 7000);
    train_learn_begin(&learn, 30000, 0);
    train_learn_expire(&learn, 30000);
    cJSON_AddItemToArray(array, learn_json(&learn));
    return array;
}

static cJSON *train_settings(void) {
    cJSON *const array = cJSON_CreateArray();
    cJSON_AddItemToArray(array, settings_json(false, &state.train.config));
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
    config.schedule.enabled = true;
    config.schedule.days[0] = (ApiTrainDay){.enabled = true, .start = "22:00", .stop = "01:30"};
    config.schedule.days[6].enabled = false;
    strcpy(config.schedule.time_zone, "CST6CDT");
    config.train.functions[0].lights = false;
    config.zones_count = 4;
    cJSON_AddItemToArray(array, settings_json(true, &config));
    return array;
}

static cJSON *clock_json(void) {
    const ApiGatewayClock clock = {
        .has_time = true,
        .time = "2026-12-20T17:05:00",
        .source = API_CLOCK_SOURCE_MANUAL,
        .settings = api_time_settings_default,
    };
    return json_of(&api_gateway_clock_codec, &clock);
}

static const ApiLightsBoard fixture_board = {.version = "0.14.0", .led_count = 224, .segment_limit = 32};

static ApiLightsConfig fixture_lights_config(void) {
    ApiLightsConfig config = api_lights_config_default;
    config.wled = (ApiLightsWled){.enabled = true, .address = "wled-village.local"};
    config.has_location = true;
    config.location = (ApiLightsLocation){.name = "Rochester", .latitude = 4316, .longitude = -7761};
    config.moments.dusk.weather = true;
    return config;
}

static ApiVillageSettings fixture_village;

static ApiVillageBuilding village_building(const uint16_t id, const ApiVillageStyle style, const uint16_t x) {
    ApiVillageBuilding building = api_village_building_default;
    building.id = id;
    building.style = style;
    building.x = x;
    building.y = 79;
    return building;
}

static void build_village(void) {
    fixture_village = (ApiVillageSettings){
        .saved = true,
        .config = {.buildings_count = 3, .track = api_village_track_default},
    };
    fixture_village.config.scenery_count = 2;
    fixture_village.config.scenery[0] = (ApiVillageScenery){
        .kind = API_VILLAGE_SCENERY_KIND_TREE,
        .x = 300,
        .y = 140,
        .size = 90,
        .tint = 2,
    };
    fixture_village.config.scenery[1] = (ApiVillageScenery){
        .kind = API_VILLAGE_SCENERY_KIND_CHRISTMAS_TREE,
        .x = 620,
        .y = 260,
        .size = 100,
        .mirror = true,
    };
    fixture_village.config.scenery_saved = true;
    fixture_village.config.track.zones_count = 2;
    fixture_village.config.track.zones[0] = (ApiTrackZone){.sensor = 2, .start = 9950};
    fixture_village.config.track.zones[1] = (ApiTrackZone){.sensor = 4, .start = 1200};
    ApiVillageBuilding *const buildings = fixture_village.config.buildings;
    buildings[0] = village_building(1, API_VILLAGE_STYLE_BAKERY, 129);
    strcpy(buildings[0].name, "Bakery");
    buildings[0].has_lights = true;
    buildings[0].lights = api_village_lights_default;
    buildings[1] = village_building(2, API_VILLAGE_STYLE_INN, 198);
    strcpy(buildings[1].name, "Inn");
    buildings[1].mirror = true;
    buildings[1].has_lights = true;
    buildings[1].lights = api_village_lights_default;
    buildings[1].lights.first_led = 7;
    buildings[1].lights.look =
        (ApiLightsLook){.color = {255, 0, 0}, .color_count = 3, .brightness = 80, .effect = "Solid"};
    buildings[2] = village_building(5, API_VILLAGE_STYLE_TIMBERED, 263);
}

static cJSON *village_settings(void) {
    cJSON *const array = cJSON_CreateArray();
    const ApiVillageSettings fresh = {.saved = false, .config = api_village_config_default};
    cJSON_AddItemToArray(array, json_of(&api_village_settings_codec, &fresh));
    cJSON_AddItemToArray(array, json_of(&api_village_settings_codec, &fixture_village));
    return array;
}

static cJSON *lights_settings(void) {
    cJSON *const array = cJSON_CreateArray();
    const ApiLightsSettings fresh = {.saved = false, .config = api_lights_config_default};
    cJSON_AddItemToArray(array, json_of(&api_lights_settings_codec, &fresh));
    const ApiLightsSettings saved = {.saved = true, .config = fixture_lights_config()};
    cJSON_AddItemToArray(array, json_of(&api_lights_settings_codec, &saved));
    return array;
}

static Lights fixture_lights;

static cJSON *lights_status_json(void) {
    ApiLightsStatus status;
    lights_status(&fixture_lights, &status);
    return json_of(&api_lights_status_codec, &status);
}

static cJSON *lights_statuses(void) {
    static LightsConfig config;
    const ApiLightsConfig settings = fixture_lights_config();
    lights_config_compose(&settings, &fixture_village.config, &config);
    lights_init(&fixture_lights, &config, 1);
    cJSON *const array = cJSON_CreateArray();
    cJSON_AddItemToArray(array, lights_status_json());
    lights_effects_parse(wled_effects_0_14, &fixture_lights.effects);
    lights_connected(&fixture_lights, &fixture_board);
    lights_switch_house(&fixture_lights, 2, false);
    cJSON_AddItemToArray(array, lights_status_json());
    const LightsMomentsClock dusk = {
        .now_ms = 1000,
        .known = true,
        .day = 20809,
        .minute = 980,
        .sunset = 1003,
        .cloud_cover = 40,
    };
    lights_tick_moments(&fixture_lights, &dusk);
    lights_party(&fixture_lights, 2, 1000);
    cJSON_AddItemToArray(array, lights_status_json());
    return array;
}

static cJSON *lights_effects(void) {
    cJSON *const array = cJSON_CreateArray();
    LightsEffectCursor cursor = {.offset = 0, .id = 0};
    ApiLightsEffect effect;
    while (lights_effects_next(&fixture_lights.effects, &cursor, &effect)) {
        if (effect.id % 40 == 0 || effect.id == 102)
            cJSON_AddItemToArray(array, json_of(&api_lights_effect_codec, &effect));
    }
    return array;
}

static void add_lights_event(cJSON *const events) {
    ApiEvent event = {.type = API_EVENT_LIGHTS};
    lights_status(&fixture_lights, &event.as.lights.lights);
    add_event(events, &event);
}

int main(void) {
    build_layout();
    build_throttles();
    const ApiStatus status = example_status();
    cJSON *const fixtures = cJSON_CreateObject();
    cJSON_AddItemToObject(fixtures, "Error", errors());
    cJSON_AddItemToObject(fixtures, "Power", one(power_json(&state.layout.power)));
    cJSON_AddItemToObject(fixtures, "Switch", one(switch_json(&state.layout.switches[0])));
    cJSON_AddItemToObject(fixtures, "Sensor", one(sensor_json(&state.layout.sensors[0])));
    add_lists(fixtures);
    cJSON_AddItemToObject(fixtures, "Status", one(json_of(&api_status_codec, &status)));
    cJSON_AddItemToObject(fixtures, "Performance", one(performance_json()));
    cJSON_AddItemToObject(fixtures, "TrainStatus", train_statuses());
    cJSON_AddItemToObject(fixtures, "TrainSettings", train_settings());
    cJSON_AddItemToObject(fixtures, "TrainLearn", train_learns());
    cJSON_AddItemToObject(fixtures, "GatewayClock", one(clock_json()));
    cJSON_AddItemToObject(fixtures, "Snapshot", one(snapshot_json(&status)));
    build_village();
    cJSON_AddItemToObject(fixtures, "VillageSettings", village_settings());
    cJSON_AddItemToObject(fixtures, "LightsSettings", lights_settings());
    cJSON_AddItemToObject(fixtures, "LightsStatus", lights_statuses());
    cJSON_AddItemToObject(fixtures, "LightsEffect", lights_effects());
    cJSON *const all_events = events(&status);
    add_lights_event(all_events);
    cJSON_AddItemToObject(fixtures, "Event", all_events);
    char *const text = cJSON_Print(fixtures);
    puts(text);
    free(text);
    cJSON_Delete(fixtures);
    return 0;
}
