/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdlib.h>
#include <string.h>

#include "api_map_snapshot.h"
#include "api_map_throttle.h"
#include "api_map_train.h"
#include "codec_print.h"
#include "heap_watch.h"
#include "lights.h"
#include "messages.h"
#include "perf_counters.h"
#include "settings.h"
#include "test.h"
#include "train_saved.h"
#include "village_saved.h"
#include "village_worst.h"

#define SLOT_SIZE 2048
#define SCRATCH_SIZE 2048

static GatewayState state;
static ApiEvent event;
static ApiCodecWriter writer;
static char slot[SLOT_SIZE];
static VillageConfig village;
static VillageConfig body;
static TrainConfig kept;
static ApiTrainSettings reply;
static _Alignas(8) unsigned char scratch[SCRATCH_SIZE];
static const ApiLightsBoard board = {.version = "0.14.0", .led_count = 224, .segment_limit = 32};
static Lights lights;
static LightsConfig lights_config;
static char message[LIGHTS_MESSAGE_LIMIT + 1];

static size_t encode_event(void) {
    size_t length = 0;
    TEST_ASSERT(api_codec_fill(&writer, api_event_write, &event, slot, sizeof(slot), &length));
    return length;
}

static void build_state(void) {
    TrainConfig train;
    train_default_config(&train);
    gateway_state_init(&state, 0x1234, &train, 7);
    const LocoNetMessageRaw power = message_power_on();
    ThrottleOutbox outbox = {.count = 0};
    layout_apply(&state.layout, &power, 5);
    throttle_table_message(&state.throttles, &power, 5, &outbox);
}

static void an_event_takes_nothing_from_the_heap(void) {
    build_state();
    lights_default_config(&lights_config);
    lights_init(&lights, &lights_config, 1);
    lights_connected(&lights, &board);
    const uint32_t before = perf_runtime_allocations();
    heap_watch_start();
    const LocoNetMessageRaw power = message_power_on();
    memset(&event, 0, sizeof(event));
    event.type = API_EVENT_PACKET;
    api_map_packet(&power, 9, &event.as.packet.packet);
    encode_event();
    memset(&event, 0, sizeof(event));
    event.type = API_EVENT_TRAIN;
    api_map_train_status(&state.train, 9, &event.as.train.train);
    encode_event();
    memset(&event, 0, sizeof(event));
    event.type = API_EVENT_LIGHTS;
    lights_status(&lights, &event.as.lights.lights);
    encode_event();
    TEST_ASSERT(lights_next_message(&lights, 0, message, sizeof(message)) > 0);
    TEST_ASSERT(heap_watch_stop() == 0);
    TEST_ASSERT(perf_runtime_allocations() == before);
}

static bool keep(void *const context, const void *const value) {
    (void)context;
    memcpy(&kept, value, sizeof(kept));
    return true;
}

static bool none(void *const context, void *const out) {
    (void)context;
    (void)out;
    return false;
}

static void no_lock(void *const context) {
    (void)context;
}

static bool discard(void *const context, const char *const text, const size_t length) {
    (void)context;
    (void)text;
    (void)length;
    return true;
}

static void *take_scratch(const size_t size) {
    return size <= sizeof(scratch) ? scratch : NULL;
}

static void release_nothing(void *const block) {
    (void)block;
}

static void read_status(ApiStatus *const out) {
    memset(out, 0, sizeof(*out));
}

static void read_lights(ApiLightsStatus *const out) {
    memset(out, 0, sizeof(*out));
}

static void a_request_takes_nothing_from_the_heap(void) {
    build_state();
    village_worst(&village);
    char *const text = api_codec_print_saved(&village_saved, &village);
    TrainConfig train;
    train_default_config(&train);
    SettingsResource resource = {
        .form = &train_saved,
        .store = {.load = none, .save = keep, .context = NULL},
        .lock = {.take = no_lock, .give = no_lock, .context = NULL},
        .defaults = NULL,
        .problem = NULL,
        .apply = NULL,
        .reply = &reply,
        .saved = &reply.saved,
        .config = &reply.config,
    };
    const ApiMapSnapshotSource source = {
        .state = &state,
        .lock = NULL,
        .ts_ms = 9,
        .status = read_status,
        .lights = read_lights,
        .allocate = take_scratch,
        .release = release_nothing,
    };
    const uint32_t before = perf_runtime_allocations();
    heap_watch_start();
    ApiError error;
    TEST_ASSERT(api_codec_parse_saved(&village_saved, text, &body, &error));
    const char *problem = NULL;
    TEST_ASSERT(settings_configure(&resource, &train, &problem) == SETTINGS_SAVED);
    const ApiCodecTyped typed = {.type = &api_train_settings_codec, .value = &reply};
    TEST_ASSERT(api_codec_stream(&writer, api_codec_write_typed, &typed, discard, NULL));
    TEST_ASSERT(api_codec_stream(&writer, api_map_snapshot_write, &source, discard, NULL));
    TEST_ASSERT(heap_watch_stop() == 0);
    TEST_ASSERT(perf_runtime_allocations() == before);
    free(text);
}

static const Test tests[] = {
    {.name = "an event takes nothing from the heap", .run = an_event_takes_nothing_from_the_heap},
    {.name = "a request takes nothing from the heap", .run = a_request_takes_nothing_from_the_heap},
};

const TestSuite no_heap_tests = {.name = "no heap", .tests = tests, .count = TEST_COUNT(tests)};
