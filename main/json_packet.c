/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "json_packet.h"

#include <stddef.h>
#include <stdio.h>

#include "json_layout.h"

#define JSON_HEX_BYTE_SIZE 3
#define JSON_PACKET_BYTES_SIZE (LOCONET_MESSAGE_MAX_SIZE * JSON_HEX_BYTE_SIZE)
#define JSON_LOCO_FUNCTION_MAX 12

typedef void (*JsonFieldDecoder)(const LocoNetMessageRaw *message, cJSON *fields);

typedef struct JsonFieldRoute {
    uint8_t opcode;
    JsonFieldDecoder decoder;
} JsonFieldRoute;

static const char *const json_transmit_result_names[] = {
    [LOCONET_TRANSMIT_OK] = "ok",
    [LOCONET_TRANSMIT_BUS_BUSY] = "bus_busy",
    [LOCONET_TRANSMIT_NO_ECHO] = "no_echo",
    [LOCONET_TRANSMIT_DISCONNECTED] = "disconnected",
    [LOCONET_TRANSMIT_CANCELLED] = "cancelled",
};

const char *json_transmit_result_name(const LocoNetTransmitResult result) {
    return json_transmit_result_names[result];
}

static void json_bytes(const uint8_t *const bytes, const size_t size, char *const out) {
    size_t length = 0;
    for (size_t i = 0; i < size; i++) {
        length += (size_t)snprintf(&out[length], JSON_HEX_BYTE_SIZE + 1, i == 0 ? "%02X" : " %02X", bytes[i]);
    }
    out[length] = '\0';
}

static cJSON *json_function_list(const uint32_t functions) {
    cJSON *const array = cJSON_CreateArray();
    for (int function = 0; function <= JSON_LOCO_FUNCTION_MAX; function++) {
        if (functions & LOCONET_FUNCTION(function)) {
            cJSON_AddItemToArray(array, cJSON_CreateNumber(function));
        }
    }
    return array;
}

static void json_fields_switch(const LocoNetMessageSwitchRequest *const request, cJSON *const fields) {
    cJSON_AddNumberToObject(fields, "address", request->address);
    cJSON_AddStringToObject(fields, "direction", json_switch_direction_name(request->direction));
    cJSON_AddStringToObject(fields, "output", request->output == LOCONET_SWITCH_OUTPUT_ON ? "on" : "off");
}

static void json_fields_switch_request(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSwitchRequest request;
    if (loconet_message_switch_request_decode(message, &request)) {
        json_fields_switch(&request, fields);
    }
}

static void json_fields_switch_ack(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSwitchRequest request;
    if (loconet_message_switch_ack_decode(message, &request)) {
        json_fields_switch(&request, fields);
    }
}

static void json_fields_input(
    const uint16_t address,
    const LocoNetInputSource source,
    const LocoNetInputState state,
    cJSON *const fields
) {
    cJSON_AddNumberToObject(fields, "address", address);
    cJSON_AddStringToObject(fields, "source", source == LOCONET_INPUT_SOURCE_SWITCH ? "switch" : "aux");
    cJSON_AddStringToObject(fields, "state", state == LOCONET_INPUT_STATE_ON ? "on" : "off");
}

static void json_fields_switch_report(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSwitchInputReport input;
    if (loconet_message_switch_input_report_decode(message, &input)) {
        cJSON_AddStringToObject(fields, "report", "input");
        json_fields_input(input.address, input.source, input.state, fields);
        return;
    }
    LocoNetMessageSwitchOutputReport output;
    if (!loconet_message_switch_output_report_decode(message, &output)) {
        return;
    }
    cJSON_AddStringToObject(fields, "report", "output");
    cJSON_AddNumberToObject(fields, "address", output.address);
    cJSON_AddBoolToObject(fields, "closed", output.closed == LOCONET_SWITCH_OUTPUT_ON);
    cJSON_AddBoolToObject(fields, "thrown", output.thrown == LOCONET_SWITCH_OUTPUT_ON);
}

static void json_fields_input_report(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageInputReport report;
    if (loconet_message_input_report_decode(message, &report)) {
        json_fields_input(report.address, report.source, report.state, fields);
    }
}

static void json_fields_long_ack(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLongAck ack;
    if (!loconet_message_long_ack_decode(message, &ack)) {
        return;
    }
    cJSON_AddStringToObject(fields, "opcode", loconet_opcode_to_string(ack.opcode));
    cJSON_AddNumberToObject(fields, "response", ack.response);
}

static void json_fields_loco_address(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoAddress request;
    if (loconet_message_loco_address_decode(message, &request)) {
        cJSON_AddNumberToObject(fields, "address", request.address);
    }
}

static void json_fields_slot_request(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSlotDataRequest request;
    if (loconet_message_slot_data_request_decode(message, &request)) {
        cJSON_AddNumberToObject(fields, "slot", request.slot);
    }
}

static void json_fields_move_slots(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageMoveSlots move;
    if (!loconet_message_move_slots_decode(message, &move)) {
        return;
    }
    cJSON_AddNumberToObject(fields, "source", move.source);
    cJSON_AddNumberToObject(fields, "destination", move.destination);
}

static void json_fields_loco_speed(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoSpeed speed;
    if (!loconet_message_loco_speed_decode(message, &speed)) {
        return;
    }
    cJSON_AddNumberToObject(fields, "slot", speed.slot);
    cJSON_AddNumberToObject(fields, "speed", speed.speed);
}

static void json_fields_loco_dirf(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoDirf dirf;
    if (!loconet_message_loco_dirf_decode(message, &dirf)) {
        return;
    }
    cJSON_AddNumberToObject(fields, "slot", dirf.slot);
    cJSON_AddStringToObject(fields, "direction", json_direction_name(dirf.direction));
    cJSON_AddItemToObject(fields, "functions_on", json_function_list(dirf.functions));
}

static void json_fields_loco_sound(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoSound sound;
    if (!loconet_message_loco_sound_decode(message, &sound)) {
        return;
    }
    cJSON_AddNumberToObject(fields, "slot", sound.slot);
    cJSON_AddItemToObject(fields, "functions_on", json_function_list(sound.functions));
}

static void json_fields_loco_f912(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoF912 f912;
    if (!loconet_message_loco_f912_decode(message, &f912)) {
        return;
    }
    cJSON_AddNumberToObject(fields, "slot", f912.slot);
    cJSON_AddItemToObject(fields, "functions_on", json_function_list(f912.functions));
}

static void json_fields_slot_status(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSlotStatus status;
    if (!loconet_message_slot_status_decode(message, &status)) {
        return;
    }
    cJSON_AddNumberToObject(fields, "slot", status.slot);
    cJSON_AddStringToObject(fields, "activity", json_slot_activity_name(status.status.activity));
}

static void json_fields_slot_data(const LocoNetMessageSlotData *const data, cJSON *const fields) {
    cJSON_AddNumberToObject(fields, "slot", data->slot);
    cJSON_AddNumberToObject(fields, "address", data->address);
    cJSON_AddNumberToObject(fields, "speed", data->speed);
    cJSON_AddStringToObject(fields, "direction", json_direction_name(data->direction));
    cJSON_AddStringToObject(fields, "activity", json_slot_activity_name(data->status.activity));
    cJSON_AddNumberToObject(fields, "throttle_id", data->throttle_id);
}

static void json_fields_slot_read(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSlotData data;
    if (loconet_message_slot_data_read_decode(message, &data)) {
        json_fields_slot_data(&data, fields);
    }
}

static void json_fields_slot_write(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSlotData data;
    if (loconet_message_slot_data_write_decode(message, &data)) {
        json_fields_slot_data(&data, fields);
    }
}

static void json_fields_immediate_packet(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageImmediatePacket packet;
    if (!loconet_message_immediate_packet_decode(message, &packet)) {
        return;
    }
    char dcc[LOCONET_IMM_PACKET_MAX_BYTES * JSON_HEX_BYTE_SIZE];
    json_bytes(packet.packet, packet.size, dcc);
    cJSON_AddStringToObject(fields, "dcc", dcc);
    cJSON_AddNumberToObject(fields, "repeat", packet.repeat);
}

static const JsonFieldRoute json_field_routes[] = {
    {LOCONET_OPC_SW_REQ, json_fields_switch_request},
    {LOCONET_OPC_SW_ACK, json_fields_switch_ack},
    {LOCONET_OPC_SW_REP, json_fields_switch_report},
    {LOCONET_OPC_INPUT_REP, json_fields_input_report},
    {LOCONET_OPC_LONG_ACK, json_fields_long_ack},
    {LOCONET_OPC_LOCO_ADR, json_fields_loco_address},
    {LOCONET_OPC_RQ_SL_DATA, json_fields_slot_request},
    {LOCONET_OPC_MOVE_SLOTS, json_fields_move_slots},
    {LOCONET_OPC_LOCO_SPD, json_fields_loco_speed},
    {LOCONET_OPC_LOCO_DIRF, json_fields_loco_dirf},
    {LOCONET_OPC_LOCO_SND, json_fields_loco_sound},
    {LOCONET_OPC_LOCO_F912, json_fields_loco_f912},
    {LOCONET_OPC_SLOT_STAT1, json_fields_slot_status},
    {LOCONET_OPC_SL_RD_DATA, json_fields_slot_read},
    {LOCONET_OPC_WR_SL_DATA, json_fields_slot_write},
    {LOCONET_OPC_IMM_PACKET, json_fields_immediate_packet},
};

static cJSON *json_packet_fields(const LocoNetMessageRaw *const message) {
    cJSON *const fields = cJSON_CreateObject();
    const uint8_t opcode = loconet_message_raw_opcode(message);
    for (size_t i = 0; i < sizeof(json_field_routes) / sizeof(json_field_routes[0]); i++) {
        if (json_field_routes[i].opcode == opcode) {
            json_field_routes[i].decoder(message, fields);
        }
    }
    return fields;
}

cJSON *json_packet(const Packet *const packet) {
    const LocoNetMessageRaw *const message = &packet->message;
    char bytes[JSON_PACKET_BYTES_SIZE];
    json_bytes(message->data, message->size, bytes);
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddNumberToObject(object, "ts", (double)packet->ts_ms);
    cJSON_AddNumberToObject(object, "opcode", loconet_message_raw_opcode(message));
    cJSON_AddStringToObject(object, "name", loconet_opcode_to_string(loconet_message_raw_opcode(message)));
    cJSON_AddStringToObject(object, "bytes", bytes);
    cJSON_AddItemToObject(object, "fields", json_packet_fields(message));
    return object;
}

cJSON *json_packets(const Packets *const packets) {
    cJSON *const array = cJSON_CreateArray();
    for (uint8_t i = 0; i < packets->count; i++) {
        cJSON_AddItemToArray(array, json_packet(packets_at(packets, i)));
    }
    return array;
}

cJSON *json_transmit(const LocoNetMessageRaw *const message, const LocoNetTransmitResult result, const int64_t ts_ms) {
    const Packet packet = {.ts_ms = ts_ms, .message = *message};
    cJSON *const object = cJSON_CreateObject();
    cJSON_AddStringToObject(object, "type", "transmit");
    cJSON_AddNumberToObject(object, "ts", (double)ts_ms);
    cJSON_AddStringToObject(object, "result", json_transmit_result_name(result));
    cJSON_AddItemToObject(object, "packet", json_packet(&packet));
    return object;
}
