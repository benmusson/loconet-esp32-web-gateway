/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_snapshot.h"

#include "api_map_train.h"

typedef union ApiMapSnapshotPiece {
    ApiStatus status;
    ApiPower power;
    ApiTrainStatus train;
    ApiLightsStatus lights;
} ApiMapSnapshotPiece;

static void api_map_snapshot_object(
    ApiCodecObject *const object,
    const char *const name,
    const ApiCodecType *const type,
    const void *const value
) {
    api_codec_object_key(object, name);
    api_codec_write(type, value, object->writer, NULL);
}

static void api_map_snapshot_list(
    ApiCodecObject *const object,
    const char *const name,
    const ApiCodecWrite write,
    const void *const list
) {
    api_codec_object_key(object, name);
    write(list, object->writer);
}

static void api_map_snapshot_layout(
    const ApiMapSnapshotSource *const source,
    ApiMapSnapshotPiece *const piece,
    ApiCodecObject *const object
) {
    const Layout *const layout = &source->state->layout;
    ApiMapSnapshotCursors cursors;
    api_map_take(source->lock);
    api_map_power(&layout->power, &piece->power);
    api_map_give(source->lock);
    api_map_snapshot_object(object, "power", &api_power_codec, &piece->power);
    const ApiSlotList slots = api_map_slots(&cursors.slots, layout, source->lock);
    api_map_snapshot_list(object, "slots", api_slot_list_write, &slots);
    const ApiSwitchList switches = api_map_switches(&cursors.switches, layout, source->lock);
    api_map_snapshot_list(object, "switches", api_switch_list_write, &switches);
    const ApiSensorList sensors = api_map_sensors(&cursors.sensors, layout, source->lock);
    api_map_snapshot_list(object, "sensors", api_sensor_list_write, &sensors);
    const ApiThrottleList throttles = api_map_throttles(&cursors.throttles, &source->state->throttles, source->lock);
    api_map_snapshot_list(object, "throttles", api_throttle_list_write, &throttles);
}

static void api_map_snapshot_rest(
    const ApiMapSnapshotSource *const source,
    ApiMapSnapshotPiece *const piece,
    ApiCodecObject *const object
) {
    api_map_take(source->lock);
    api_map_train_status(&source->state->train, source->ts_ms, &piece->train);
    api_map_give(source->lock);
    api_map_snapshot_object(object, "train", &api_train_status_codec, &piece->train);
    source->lights(&piece->lights);
    api_map_snapshot_object(object, "lights", &api_lights_status_codec, &piece->lights);
    ApiMapPacketCursor packets_cursor;
    const ApiPacketList packets = api_map_packets(&packets_cursor, &source->state->packets, source->lock);
    api_map_snapshot_list(object, "packets", api_packet_list_write, &packets);
}

bool api_map_snapshot_write(const void *const value, ApiCodecWriter *const writer) {
    const ApiMapSnapshotSource *const source = value;
    ApiMapSnapshotPiece *const piece = source->allocate(sizeof(ApiMapSnapshotPiece));
    if (!piece) return false;
    ApiCodecObject object = api_codec_object_begin(writer);
    api_codec_object_key(&object, "type");
    api_codec_write_string(writer, "snapshot");
    api_codec_object_key(&object, "ts");
    api_codec_write_number(writer, source->ts_ms);
    source->status(&piece->status);
    api_map_snapshot_object(&object, "status", &api_status_codec, &piece->status);
    api_map_snapshot_layout(source, piece, &object);
    api_map_snapshot_rest(source, piece, &object);
    api_codec_object_end(&object);
    source->release(piece);
    return !writer->failed;
}
