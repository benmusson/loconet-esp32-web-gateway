/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_snapshot.h"

#include <stddef.h>

#include "api_map_train.h"
#include "array_count.h"

typedef struct ApiMapSnapshotPiece {
    union {
        int64_t ts;
        ApiStatus status;
        ApiPower power;
        ApiSlotList slots;
        ApiSwitchList switches;
        ApiSensorList sensors;
        ApiThrottleList throttles;
        ApiTrainStatus train;
        ApiLightsStatus lights;
        ApiPacketList packets;
    } value;
    union {
        ApiMapLayoutCursor layout;
        ApiMapThrottleCursor throttles;
        ApiMapPacketCursor packets;
    } cursor;
} ApiMapSnapshotPiece;

typedef void (*ApiMapSnapshotFill)(const ApiMapSnapshotSource *source, ApiMapSnapshotPiece *piece);

typedef struct ApiMapSnapshotMember {
    size_t offset;
    ApiMapSnapshotFill fill;
} ApiMapSnapshotMember;

static void api_map_snapshot_ts(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    piece->value.ts = source->ts_ms;
}

static void api_map_snapshot_status(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    source->status(&piece->value.status);
}

static void api_map_snapshot_power(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    api_map_take(source->lock);
    api_map_power(&source->state->layout.power, &piece->value.power);
    api_map_give(source->lock);
}

static void api_map_snapshot_slots(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    piece->value.slots = api_map_slots(&piece->cursor.layout, &source->state->layout, source->lock);
}

static void api_map_snapshot_switches(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    piece->value.switches = api_map_switches(&piece->cursor.layout, &source->state->layout, source->lock);
}

static void api_map_snapshot_sensors(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    piece->value.sensors = api_map_sensors(&piece->cursor.layout, &source->state->layout, source->lock);
}

static void api_map_snapshot_throttles(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    piece->value.throttles = api_map_throttles(&piece->cursor.throttles, &source->state->throttles, source->lock);
}

static void api_map_snapshot_train(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    api_map_take(source->lock);
    api_map_train_status(&source->state->train, source->ts_ms, &piece->value.train);
    api_map_give(source->lock);
}

static void api_map_snapshot_lights(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    source->lights(&piece->value.lights);
}

static void api_map_snapshot_packets(const ApiMapSnapshotSource *const source, ApiMapSnapshotPiece *const piece) {
    piece->value.packets = api_map_packets(&piece->cursor.packets, &source->state->packets, source->lock);
}

static const ApiMapSnapshotMember api_map_snapshot_members[] = {
    {.offset = offsetof(ApiSnapshot, ts), .fill = api_map_snapshot_ts},
    {.offset = offsetof(ApiSnapshot, status), .fill = api_map_snapshot_status},
    {.offset = offsetof(ApiSnapshot, power), .fill = api_map_snapshot_power},
    {.offset = offsetof(ApiSnapshot, slots), .fill = api_map_snapshot_slots},
    {.offset = offsetof(ApiSnapshot, switches), .fill = api_map_snapshot_switches},
    {.offset = offsetof(ApiSnapshot, sensors), .fill = api_map_snapshot_sensors},
    {.offset = offsetof(ApiSnapshot, throttles), .fill = api_map_snapshot_throttles},
    {.offset = offsetof(ApiSnapshot, train), .fill = api_map_snapshot_train},
    {.offset = offsetof(ApiSnapshot, lights), .fill = api_map_snapshot_lights},
    {.offset = offsetof(ApiSnapshot, packets), .fill = api_map_snapshot_packets},
};

static ApiMapSnapshotFill api_map_snapshot_fill(const ApiCodecField *const field) {
    if (field->kind == API_CODEC_LITERAL) return NULL;
    for (size_t i = 0; i < ARRAY_COUNT(api_map_snapshot_members); i++) {
        if (api_map_snapshot_members[i].offset == field->offset) return api_map_snapshot_members[i].fill;
    }
    return NULL;
}

bool api_map_snapshot_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiMapSnapshotSource *const source = value;
    ApiMapSnapshotPiece *const piece = source->allocate(sizeof(ApiMapSnapshotPiece));
    if (!piece) return false;
    ApiCodecObject object = api_codec_object_begin(writer);
    for (size_t i = 0; i < api_snapshot_codec.field_count; i++) {
        const ApiCodecField *const field = &api_snapshot_codec.fields[i];
        const ApiMapSnapshotFill fill = api_map_snapshot_fill(field);
        if (fill) fill(source, piece);
        api_codec_object_key(&object, field->name);
        api_codec_write_value(writer, field, &piece->value, NULL);
    }
    api_codec_object_end(&object);
    source->release(piece);
    return !writer->failed;
}
