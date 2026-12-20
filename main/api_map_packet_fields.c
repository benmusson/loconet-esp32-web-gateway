/* SPDX-License-Identifier: GPL-3.0-or-later */

#include <stdio.h>

#include "api_map_layout.h"
#include "api_map_packet.h"

#define API_MAP_HEX_BYTE_SIZE 3
#define API_MAP_LOCO_FUNCTION_MAX 12

typedef void (*ApiMapFieldDecoder)(const LocoNetMessageRaw *message, cJSON *fields);

typedef struct ApiMapFieldRoute {
    uint8_t opcode;
    ApiMapFieldDecoder decoder;
} ApiMapFieldRoute;

static void api_map_hex(const uint8_t *const bytes, const size_t size, char *const out) {
    size_t length = 0;
    for (size_t i = 0; i < size; i++) {
        length += (size_t)snprintf(&out[length], API_MAP_HEX_BYTE_SIZE + 1, i == 0 ? "%02X" : " %02X", bytes[i]);
    }
    out[length] = '\0';
}

static cJSON *api_map_function_list(const uint32_t functions) {
    cJSON *const array = cJSON_CreateArray();
    for (int function = 0; function <= API_MAP_LOCO_FUNCTION_MAX; function++) {
        if (functions & LOCONET_FUNCTION(function)) cJSON_AddItemToArray(array, cJSON_CreateNumber(function));
    }
    return array;
}

static void api_map_fields_switch(const LocoNetMessageSwitchRequest *const request, cJSON *const fields) {
    cJSON_AddNumberToObject(fields, "address", request->address);
    cJSON_AddStringToObject(
        fields,
        "direction",
        api_switch_direction_names[api_map_switch_direction(request->direction)]
    );
    cJSON_AddStringToObject(fields, "output", request->output == LOCONET_SWITCH_OUTPUT_ON ? "on" : "off");
}

static void api_map_fields_switch_request(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSwitchRequest request;
    if (loconet_message_switch_request_decode(message, &request)) api_map_fields_switch(&request, fields);
}

static void api_map_fields_switch_ack(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSwitchRequest request;
    if (loconet_message_switch_ack_decode(message, &request)) api_map_fields_switch(&request, fields);
}

static void api_map_fields_input(
    const uint16_t address,
    const LocoNetInputSource source,
    const LocoNetInputState state,
    cJSON *const fields
) {
    cJSON_AddNumberToObject(fields, "address", address);
    cJSON_AddStringToObject(fields, "source", source == LOCONET_INPUT_SOURCE_SWITCH ? "switch" : "aux");
    cJSON_AddStringToObject(fields, "state", state == LOCONET_INPUT_STATE_ON ? "on" : "off");
}

static void api_map_fields_switch_report(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSwitchInputReport input;
    if (loconet_message_switch_input_report_decode(message, &input)) {
        cJSON_AddStringToObject(fields, "report", "input");
        api_map_fields_input(input.address, input.source, input.state, fields);
        return;
    }
    LocoNetMessageSwitchOutputReport output;
    if (!loconet_message_switch_output_report_decode(message, &output)) return;
    cJSON_AddStringToObject(fields, "report", "output");
    cJSON_AddNumberToObject(fields, "address", output.address);
    cJSON_AddBoolToObject(fields, "closed", output.closed == LOCONET_SWITCH_OUTPUT_ON);
    cJSON_AddBoolToObject(fields, "thrown", output.thrown == LOCONET_SWITCH_OUTPUT_ON);
}

static void api_map_fields_input_report(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageInputReport report;
    if (loconet_message_input_report_decode(message, &report)) {
        api_map_fields_input(report.address, report.source, report.state, fields);
    }
}

static void api_map_fields_long_ack(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLongAck ack;
    if (!loconet_message_long_ack_decode(message, &ack)) return;
    cJSON_AddStringToObject(fields, "opcode", loconet_opcode_to_string(ack.opcode));
    cJSON_AddNumberToObject(fields, "response", ack.response);
}

static void api_map_fields_loco_address(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoAddress request;
    if (loconet_message_loco_address_decode(message, &request)) {
        cJSON_AddNumberToObject(fields, "address", request.address);
    }
}

static void api_map_fields_slot_request(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSlotDataRequest request;
    if (loconet_message_slot_data_request_decode(message, &request)) {
        cJSON_AddNumberToObject(fields, "slot", request.slot);
    }
}

static void api_map_fields_move_slots(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageMoveSlots move;
    if (!loconet_message_move_slots_decode(message, &move)) return;
    cJSON_AddNumberToObject(fields, "source", move.source);
    cJSON_AddNumberToObject(fields, "destination", move.destination);
}

static void api_map_fields_loco_speed(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoSpeed speed;
    if (!loconet_message_loco_speed_decode(message, &speed)) return;
    cJSON_AddNumberToObject(fields, "slot", speed.slot);
    cJSON_AddNumberToObject(fields, "speed", speed.speed);
}

static void api_map_fields_loco_dirf(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoDirf dirf;
    if (!loconet_message_loco_dirf_decode(message, &dirf)) return;
    cJSON_AddNumberToObject(fields, "slot", dirf.slot);
    cJSON_AddStringToObject(fields, "direction", api_direction_names[api_map_direction(dirf.direction)]);
    cJSON_AddItemToObject(fields, "functions_on", api_map_function_list(dirf.functions));
}

static void api_map_fields_loco_sound(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoSound sound;
    if (!loconet_message_loco_sound_decode(message, &sound)) return;
    cJSON_AddNumberToObject(fields, "slot", sound.slot);
    cJSON_AddItemToObject(fields, "functions_on", api_map_function_list(sound.functions));
}

static void api_map_fields_loco_f912(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageLocoF912 f912;
    if (!loconet_message_loco_f912_decode(message, &f912)) return;
    cJSON_AddNumberToObject(fields, "slot", f912.slot);
    cJSON_AddItemToObject(fields, "functions_on", api_map_function_list(f912.functions));
}

static void api_map_fields_slot_status(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSlotStatus status;
    if (!loconet_message_slot_status_decode(message, &status)) return;
    cJSON_AddNumberToObject(fields, "slot", status.slot);
    cJSON_AddStringToObject(
        fields,
        "activity",
        api_slot_status_activity_names[api_map_activity(status.status.activity)]
    );
}

static void api_map_fields_slot_data(const LocoNetMessageSlotData *const data, cJSON *const fields) {
    cJSON_AddNumberToObject(fields, "slot", data->slot);
    cJSON_AddNumberToObject(fields, "address", data->address);
    cJSON_AddNumberToObject(fields, "speed", data->speed);
    cJSON_AddStringToObject(fields, "direction", api_direction_names[api_map_direction(data->direction)]);
    cJSON_AddStringToObject(
        fields,
        "activity",
        api_slot_status_activity_names[api_map_activity(data->status.activity)]
    );
    cJSON_AddNumberToObject(fields, "throttle_id", data->throttle_id);
}

static void api_map_fields_slot_read(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSlotData data;
    if (loconet_message_slot_data_read_decode(message, &data)) api_map_fields_slot_data(&data, fields);
}

static void api_map_fields_slot_write(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageSlotData data;
    if (loconet_message_slot_data_write_decode(message, &data)) api_map_fields_slot_data(&data, fields);
}

static void api_map_fields_immediate_packet(const LocoNetMessageRaw *const message, cJSON *const fields) {
    LocoNetMessageImmediatePacket packet;
    if (!loconet_message_immediate_packet_decode(message, &packet)) return;
    char dcc[LOCONET_IMM_PACKET_MAX_BYTES * API_MAP_HEX_BYTE_SIZE];
    api_map_hex(packet.packet, packet.size, dcc);
    cJSON_AddStringToObject(fields, "dcc", dcc);
    cJSON_AddNumberToObject(fields, "repeat", packet.repeat);
}

static const ApiMapFieldRoute api_map_field_routes[] = {
    {LOCONET_OPC_SW_REQ, api_map_fields_switch_request},
    {LOCONET_OPC_SW_ACK, api_map_fields_switch_ack},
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
    {LOCONET_OPC_SL_RD_DATA, api_map_fields_slot_read},
    {LOCONET_OPC_WR_SL_DATA, api_map_fields_slot_write},
    {LOCONET_OPC_IMM_PACKET, api_map_fields_immediate_packet},
};

cJSON *api_map_packet_fields(const void *const context) {
    const LocoNetMessageRaw *const message = context;
    cJSON *const fields = cJSON_CreateObject();
    const uint8_t opcode = loconet_message_raw_opcode(message);
    for (size_t i = 0; i < sizeof(api_map_field_routes) / sizeof(api_map_field_routes[0]); i++) {
        if (api_map_field_routes[i].opcode == opcode) api_map_field_routes[i].decoder(message, fields);
    }
    return fields;
}
