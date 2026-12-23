/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "api_map_layout.h"
#include "api_map_packet.h"

#define API_MAP_HEX_BYTE_SIZE 3
#define API_MAP_LOCO_FUNCTION_MAX 12

typedef void (*ApiMapFieldDecoder)(const LocoNetMessageRaw *message, ApiCodecObject *fields);

typedef struct ApiMapFieldRoute {
    uint8_t opcode;
    ApiMapFieldDecoder decoder;
} ApiMapFieldRoute;

static void api_map_number(ApiCodecObject *const fields, const char *const name, const int64_t value) {
    api_codec_object_key(fields, name);
    api_codec_write_number(fields->writer, value);
}

static void api_map_text(ApiCodecObject *const fields, const char *const name, const char *const value) {
    api_codec_object_key(fields, name);
    api_codec_write_string(fields->writer, value);
}

static void api_map_bool(ApiCodecObject *const fields, const char *const name, const bool value) {
    api_codec_object_key(fields, name);
    api_codec_write_bool(fields->writer, value);
}

static void api_map_function_list(ApiCodecObject *const fields, const uint32_t functions) {
    api_codec_object_key(fields, "functions_on");
    api_codec_write_raw(fields->writer, "[", 1);
    bool first = true;
    for (int function = 0; function <= API_MAP_LOCO_FUNCTION_MAX; function++) {
        if (!(functions & LOCONET_FUNCTION(function))) continue;
        if (!first) api_codec_write_raw(fields->writer, ",", 1);
        first = false;
        api_codec_write_number(fields->writer, function);
    }
    api_codec_write_raw(fields->writer, "]", 1);
}

static void api_map_fields_switch(const LocoNetMessageSwitchRequest *const request, ApiCodecObject *const fields) {
    api_map_number(fields, "address", request->address);
    api_map_text(fields, "direction", api_switch_direction_names[api_map_switch_direction(request->direction)]);
    api_map_text(fields, "output", request->output == LOCONET_SWITCH_OUTPUT_ON ? "on" : "off");
}

static void api_map_fields_switch_request(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageSwitchRequest request;
    const bool decoded = loconet_message_switch_request_decode(message, &request)
                      || loconet_message_switch_ack_decode(message, &request);
    if (decoded) api_map_fields_switch(&request, fields);
}

static void api_map_fields_input(
    const uint16_t address,
    const LocoNetInputSource source,
    const LocoNetInputState state,
    ApiCodecObject *const fields
) {
    api_map_number(fields, "address", address);
    api_map_text(fields, "source", source == LOCONET_INPUT_SOURCE_SWITCH ? "switch" : "aux");
    api_map_text(fields, "state", state == LOCONET_INPUT_STATE_ON ? "on" : "off");
}

static void api_map_fields_switch_report(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageSwitchInputReport input;
    if (loconet_message_switch_input_report_decode(message, &input)) {
        api_map_text(fields, "report", "input");
        api_map_fields_input(input.address, input.source, input.state, fields);
        return;
    }
    LocoNetMessageSwitchOutputReport output;
    if (!loconet_message_switch_output_report_decode(message, &output)) return;
    api_map_text(fields, "report", "output");
    api_map_number(fields, "address", output.address);
    api_map_bool(fields, "closed", output.closed == LOCONET_SWITCH_OUTPUT_ON);
    api_map_bool(fields, "thrown", output.thrown == LOCONET_SWITCH_OUTPUT_ON);
}

static void api_map_fields_input_report(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageInputReport report;
    if (loconet_message_input_report_decode(message, &report)) {
        api_map_fields_input(report.address, report.source, report.state, fields);
    }
}

static void api_map_fields_long_ack(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageLongAck ack;
    if (!loconet_message_long_ack_decode(message, &ack)) return;
    api_map_text(fields, "opcode", loconet_opcode_to_string(ack.opcode));
    api_map_number(fields, "response", ack.response);
}

static void api_map_fields_loco_address(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageLocoAddress request;
    if (loconet_message_loco_address_decode(message, &request)) {
        api_map_number(fields, "address", request.address);
    }
}

static void api_map_fields_slot_request(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageSlotDataRequest request;
    if (loconet_message_slot_data_request_decode(message, &request)) {
        api_map_number(fields, "slot", request.slot);
    }
}

static void api_map_fields_move_slots(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageMoveSlots move;
    if (!loconet_message_move_slots_decode(message, &move)) return;
    api_map_number(fields, "source", move.source);
    api_map_number(fields, "destination", move.destination);
}

static void api_map_fields_loco_speed(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageLocoSpeed speed;
    if (!loconet_message_loco_speed_decode(message, &speed)) return;
    api_map_number(fields, "slot", speed.slot);
    api_map_number(fields, "speed", speed.speed);
}

static void api_map_fields_loco_dirf(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageLocoDirf dirf;
    if (!loconet_message_loco_dirf_decode(message, &dirf)) return;
    api_map_number(fields, "slot", dirf.slot);
    api_map_text(fields, "direction", api_direction_names[api_map_direction(dirf.direction)]);
    api_map_function_list(fields, dirf.functions);
}

static void api_map_fields_loco_sound(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageLocoSound sound;
    if (!loconet_message_loco_sound_decode(message, &sound)) return;
    api_map_number(fields, "slot", sound.slot);
    api_map_function_list(fields, sound.functions);
}

static void api_map_fields_loco_f912(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageLocoF912 f912;
    if (!loconet_message_loco_f912_decode(message, &f912)) return;
    api_map_number(fields, "slot", f912.slot);
    api_map_function_list(fields, f912.functions);
}

static void api_map_fields_slot_status(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageSlotStatus status;
    if (!loconet_message_slot_status_decode(message, &status)) return;
    api_map_number(fields, "slot", status.slot);
    api_map_text(fields, "activity", api_slot_status_activity_names[api_map_activity(status.status.activity)]);
}

static void api_map_fields_slot_data(const LocoNetMessageSlotData *const data, ApiCodecObject *const fields) {
    api_map_number(fields, "slot", data->slot);
    api_map_number(fields, "address", data->address);
    api_map_number(fields, "speed", data->speed);
    api_map_text(fields, "direction", api_direction_names[api_map_direction(data->direction)]);
    api_map_text(fields, "activity", api_slot_status_activity_names[api_map_activity(data->status.activity)]);
    api_map_number(fields, "throttle_id", data->throttle_id);
}

static void api_map_fields_slot(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageSlotData data;
    const bool decoded =
        loconet_message_slot_data_read_decode(message, &data) || loconet_message_slot_data_write_decode(message, &data);
    if (decoded) api_map_fields_slot_data(&data, fields);
}

static void api_map_fields_immediate_packet(const LocoNetMessageRaw *const message, ApiCodecObject *const fields) {
    LocoNetMessageImmediatePacket packet;
    if (!loconet_message_immediate_packet_decode(message, &packet)) return;
    char dcc[LOCONET_IMM_PACKET_MAX_BYTES * API_MAP_HEX_BYTE_SIZE];
    api_map_hex(packet.packet, packet.size, dcc, sizeof(dcc));
    api_map_text(fields, "dcc", dcc);
    api_map_number(fields, "repeat", packet.repeat);
}

static const ApiMapFieldRoute api_map_field_routes[] = {
    {LOCONET_OPC_SW_REQ, api_map_fields_switch_request},
    {LOCONET_OPC_SW_ACK, api_map_fields_switch_request},
    {LOCONET_OPC_SW_REP, api_map_fields_switch_report},
    {LOCONET_OPC_INPUT_REP, api_map_fields_input_report},
    {LOCONET_OPC_LONG_ACK, api_map_fields_long_ack},
    {LOCONET_OPC_LOCO_ADR, api_map_fields_loco_address},
    {LOCONET_OPC_RQ_SL_DATA, api_map_fields_slot_request},
    {LOCONET_OPC_MOVE_SLOTS, api_map_fields_move_slots},
    {LOCONET_OPC_LOCO_SPD, api_map_fields_loco_speed},
    {LOCONET_OPC_LOCO_DIRF, api_map_fields_loco_dirf},
    {LOCONET_OPC_LOCO_SND, api_map_fields_loco_sound},
    {LOCONET_OPC_LOCO_F912, api_map_fields_loco_f912},
    {LOCONET_OPC_SLOT_STAT1, api_map_fields_slot_status},
    {LOCONET_OPC_SL_RD_DATA, api_map_fields_slot},
    {LOCONET_OPC_WR_SL_DATA, api_map_fields_slot},
    {LOCONET_OPC_IMM_PACKET, api_map_fields_immediate_packet},
};

bool api_map_packet_fields(const void *const context, ApiCodecWriter *const writer) {
    const LocoNetMessageRaw *const message = context;
    ApiCodecObject fields = api_codec_object_begin(writer);
    const uint8_t opcode = loconet_message_raw_opcode(message);
    for (size_t i = 0; i < sizeof(api_map_field_routes) / sizeof(api_map_field_routes[0]); i++) {
        if (api_map_field_routes[i].opcode == opcode) api_map_field_routes[i].decoder(message, &fields);
    }
    api_codec_object_end(&fields);
    return !writer->failed;
}
