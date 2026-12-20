#include <stdio.h>

#include "loconet_json.h"

/* Decoding follows the LocoNet Personal Edition 1.0 specification;
 * field extraction uses the loconet-esp32 deserializers. */

const char *loconet_opcode_name(uint8_t opcode) {
    switch ((LocoNetOPCode)opcode) {
    case LOCONET_OPC_GPBUSY: return "OPC_BUSY";
    case LOCONET_OPC_GPOFF: return "OPC_GPOFF";
    case LOCONET_OPC_GPON: return "OPC_GPON";
    case LOCONET_OPC_IDLE: return "OPC_IDLE";
    case LOCONET_OPC_LOCO_SPD: return "OPC_LOCO_SPD";
    case LOCONET_OPC_LOCO_DIRF: return "OPC_LOCO_DIRF";
    case LOCONET_OPC_LOCO_SND: return "OPC_LOCO_SND";
    case LOCONET_OPC_LOCO_F912: return "OPC_LOCO_F912";
    case LOCONET_OPC_SW_REQ: return "OPC_SW_REQ";
    case LOCONET_OPC_SW_REP: return "OPC_SW_REP";
    case LOCONET_OPC_INPUT_REP: return "OPC_INPUT_REP";
    case LOCONET_OPC_LONG_ACK: return "OPC_LONG_ACK";
    case LOCONET_OPC_SLOT_STAT1: return "OPC_SLOT_STAT1";
    case LOCONET_OPC_CONSIST_FUNC: return "OPC_CONSIST_FUNC";
    case LOCONET_OPC_UNLINK_SLOTS: return "OPC_UNLINK_SLOTS";
    case LOCONET_OPC_LINK_SLOTS: return "OPC_LINK_SLOTS";
    case LOCONET_OPC_MOVE_SLOTS: return "OPC_MOVE_SLOTS";
    case LOCONET_OPC_RQ_SL_DATA: return "OPC_RQ_SL_DATA";
    case LOCONET_OPC_SW_STATE: return "OPC_SW_STATE";
    case LOCONET_OPC_SW_ACK: return "OPC_SW_ACK";
    case LOCONET_OPC_LOCO_ADR: return "OPC_LOCO_ADR";
    case LOCONET_OPC_MULTI_SENSE: return "OPC_MULTI_SENSE";
    case LOCONET_OPC_EXP_SLOT_MOVE: return "OPC_EXP_SLOT_MOVE";
    case LOCONET_OPC_MULTI_SENSE_LONG: return "OPC_MULTI_SENSE_LONG";
    case LOCONET_OPC_LISSY_UPDATE: return "OPC_LISSY_UPDATE";
    case LOCONET_OPC_PEER_XFER: return "OPC_PEER_XFER";
    case LOCONET_OPC_EXP_RD_SL_DATA: return "OPC_EXP_RD_SL_DATA";
    case LOCONET_OPC_SL_RD_DATA: return "OPC_SL_RD_DATA";
    case LOCONET_OPC_IMM_PACKET: return "OPC_IMM_PACKET";
    case LOCONET_OPC_EXP_WR_SL_DATA: return "OPC_EXP_WR_SL_DATA";
    case LOCONET_OPC_WR_SL_DATA: return "OPC_WR_SL_DATA";
    default: return NULL;
    }
}

const char *loconet_slot_state_name(LocoNetSlotState state) {
    switch (state) {
    case LOCONET_SLOT_STATE_FREE: return "free";
    case LOCONET_SLOT_STATE_COMMON: return "common";
    case LOCONET_SLOT_STATE_IDLE: return "idle";
    default: return "in_use";
    }
}

static const char *direction_name(uint8_t dirf) {
    return (dirf & LOCONET_MASK_DIRF_DIRECTION) ? "reverse" : "forward";
}

/* functions: [F0..F4] from dirf, then F5..F8 if sound >= 0, then F9..F12 if f9_12 >= 0 */
static void add_function_array(cJSON *obj, uint8_t dirf, int sound, int f9_12) {
    cJSON *fn = cJSON_AddArrayToObject(obj, "functions");
    cJSON_AddItemToArray(fn, cJSON_CreateBool(dirf & LOCONET_MASK_DIRF_F0));
    cJSON_AddItemToArray(fn, cJSON_CreateBool(dirf & LOCONET_MASK_DIRF_F1));
    cJSON_AddItemToArray(fn, cJSON_CreateBool(dirf & LOCONET_MASK_DIRF_F2));
    cJSON_AddItemToArray(fn, cJSON_CreateBool(dirf & LOCONET_MASK_DIRF_F3));
    cJSON_AddItemToArray(fn, cJSON_CreateBool(dirf & LOCONET_MASK_DIRF_F4));
    if (sound >= 0) {
        for (int i = 0; i < 4; i++) cJSON_AddItemToArray(fn, cJSON_CreateBool(sound & (1 << i)));
        if (f9_12 >= 0) {
            for (int i = 0; i < 4; i++) cJSON_AddItemToArray(fn, cJSON_CreateBool(f9_12 & (1 << i)));
        }
    }
}

void loconet_slot_add_fields(cJSON *obj, const LocoNetMessageSlotData *s, int f9_12) {
    cJSON_AddNumberToObject(obj, "slot", s->slot);
    if (s->slot == LOCONET_SLOT_FAST_CLOCK) { cJSON_AddStringToObject(obj, "kind", "fast_clock"); return; }
    if (s->slot == LOCONET_SLOT_PROGRAMMER) { cJSON_AddStringToObject(obj, "kind", "programmer"); return; }

    cJSON_AddStringToObject(obj, "state", loconet_slot_state_name(loconet_slot_state(s->status)));
    cJSON_AddNumberToObject(obj, "address", s->address);
    cJSON_AddNumberToObject(obj, "speed", s->speed);
    cJSON_AddNumberToObject(obj, "speed_steps", loconet_slot_speed_steps(s->status));
    cJSON_AddStringToObject(obj, "direction", direction_name(s->dirf));
    add_function_array(obj, s->dirf, s->sound, f9_12);
    cJSON_AddNumberToObject(obj, "throttle_id", s->throttle_id);

    cJSON *trk = cJSON_AddObjectToObject(obj, "track");
    cJSON_AddBoolToObject(trk, "power", s->track & LOCONET_MASK_TRK_POWER);
    cJSON_AddBoolToObject(trk, "running", s->track & LOCONET_MASK_TRK_RUNNING);
    cJSON_AddBoolToObject(trk, "loconet_1_1", s->track & LOCONET_MASK_TRK_LOCONET_1_1);
    cJSON_AddBoolToObject(trk, "programming_busy", s->track & LOCONET_MASK_TRK_PROG_BUSY);
}

static void add_function_flags(cJSON *d, uint8_t bits, int first) {
    char key[4];
    for (int i = 0; i < 4; i++) {
        snprintf(key, sizeof(key), "f%d", first + i);
        cJSON_AddBoolToObject(d, key, bits & (1 << i));
    }
}

static void add_decoded(cJSON *d, const LocoNetMessageRaw *m) {
    if (m->size < 4) return;

    switch ((LocoNetOPCode)m->opcode) {
    case LOCONET_OPC_LOCO_SPD: {
        LocoNetMessageLocoSpeed x = loconet_message_loco_speed_deserialize(m);
        cJSON_AddNumberToObject(d, "slot", x.slot);
        cJSON_AddNumberToObject(d, "speed", x.speed);
        break;
    }
    case LOCONET_OPC_LOCO_DIRF: {
        LocoNetMessageLocoDirf x = loconet_message_loco_dirf_deserialize(m);
        cJSON_AddNumberToObject(d, "slot", x.slot);
        cJSON_AddStringToObject(d, "direction", direction_name(x.dirf));
        add_function_array(d, x.dirf, -1, -1);
        break;
    }
    case LOCONET_OPC_LOCO_SND: {
        LocoNetMessageLocoSound x = loconet_message_loco_sound_deserialize(m);
        cJSON_AddNumberToObject(d, "slot", x.slot);
        add_function_flags(d, x.sound, 5);
        break;
    }
    case LOCONET_OPC_LOCO_F912:
        cJSON_AddNumberToObject(d, "slot", m->data[1]);
        add_function_flags(d, m->data[2], 9);
        break;

    case LOCONET_OPC_SW_REQ:
    case LOCONET_OPC_SW_ACK: {
        LocoNetMessageSwitchRequest x = loconet_message_switch_request_deserialize(m);
        cJSON_AddNumberToObject(d, "address", x.address);
        cJSON_AddStringToObject(d, "position", x.direction == LOCONET_SWITCH_DIRECTION_CLOSED ? "closed" : "thrown");
        cJSON_AddBoolToObject(d, "output", x.output == LOCONET_SWITCH_OUTPUT_ON);
        break;
    }
    case LOCONET_OPC_SW_REP: {
        LocoNetMessageSwitchReport x = loconet_message_switch_report_deserialize(m);
        cJSON_AddNumberToObject(d, "address", x.address);
        if (x.type == LOCONET_SWITCH_REPORT_INPUT) {
            cJSON_AddStringToObject(d, "report", "input");
            cJSON_AddStringToObject(d, "source", x.source == LOCONET_INPUT_SOURCE_SWITCH ? "switch" : "aux");
            cJSON_AddBoolToObject(d, "level", x.state == LOCONET_INPUT_STATE_ON);
        } else {
            cJSON_AddStringToObject(d, "report", "output");
            cJSON_AddBoolToObject(d, "closed_output_on", x.closed_output_on);
            cJSON_AddBoolToObject(d, "thrown_output_on", x.thrown_output_on);
        }
        break;
    }
    case LOCONET_OPC_SW_STATE: {
        LocoNetMessageSwitchStateRequest x = loconet_message_switch_state_request_deserialize(m);
        cJSON_AddNumberToObject(d, "address", x.address);
        break;
    }
    case LOCONET_OPC_INPUT_REP: {
        LocoNetMessageInputReport x = loconet_message_input_report_deserialize(m);
        cJSON_AddNumberToObject(d, "address", x.address);
        cJSON_AddStringToObject(d, "state", x.state == LOCONET_INPUT_STATE_ON ? "occupied" : "free");
        break;
    }
    case LOCONET_OPC_LONG_ACK: {
        LocoNetMessageLongAck x = loconet_message_long_ack_deserialize(m);
        char op[5];
        snprintf(op, sizeof(op), "0x%02X", x.opcode);
        cJSON_AddStringToObject(d, "for_opcode", op);
        cJSON_AddNumberToObject(d, "ack", x.response);
        break;
    }
    case LOCONET_OPC_SLOT_STAT1: {
        LocoNetMessageSlotStatus x = loconet_message_slot_status_deserialize(m);
        cJSON_AddNumberToObject(d, "slot", x.slot);
        cJSON_AddStringToObject(d, "state", loconet_slot_state_name(loconet_slot_state(x.status)));
        break;
    }
    case LOCONET_OPC_MOVE_SLOTS: {
        LocoNetMessageMoveSlots x = loconet_message_move_slots_deserialize(m);
        cJSON_AddNumberToObject(d, "source", x.source);
        cJSON_AddNumberToObject(d, "destination", x.destination);
        break;
    }
    case LOCONET_OPC_RQ_SL_DATA: {
        LocoNetMessageRequestSlotData x = loconet_message_request_slot_data_deserialize(m);
        cJSON_AddNumberToObject(d, "slot", x.slot);
        break;
    }
    case LOCONET_OPC_LOCO_ADR: {
        LocoNetMessageLocoAddress x = loconet_message_loco_address_deserialize(m);
        cJSON_AddNumberToObject(d, "address", x.address);
        break;
    }
    case LOCONET_OPC_SL_RD_DATA:
    case LOCONET_OPC_WR_SL_DATA:
        if (m->size >= LOCONET_SLOT_DATA_SIZE && m->data[1] == LOCONET_SLOT_DATA_SIZE) {
            LocoNetMessageSlotData x = loconet_message_slot_data_deserialize(m);
            loconet_slot_add_fields(d, &x, -1);
        }
        break;
    default:
        break;
    }
}

cJSON *loconet_packet_to_cjson(const LocoNetMessageRaw *msg, const char *dir, int64_t ts_ms) {
    cJSON *ev = cJSON_CreateObject();
    if (!ev) return NULL;

    char op[5];
    snprintf(op, sizeof(op), "0x%02X", msg->opcode);
    const char *name = loconet_opcode_name(msg->opcode);

    cJSON_AddStringToObject(ev, "type", "loconet");
    cJSON_AddStringToObject(ev, "dir", dir);
    cJSON_AddNumberToObject(ev, "ts", (double)ts_ms);
    cJSON_AddStringToObject(ev, "opcode", op);
    if (name) cJSON_AddStringToObject(ev, "name", name);
    else cJSON_AddNullToObject(ev, "name");

    char raw[3 * LOCONET_IO_BUFFER_SIZE + 1] = "";
    size_t pos = 0;
    for (uint8_t i = 0; i < msg->size && i < LOCONET_IO_BUFFER_SIZE; i++) {
        pos += snprintf(raw + pos, sizeof(raw) - pos, i ? " %02X" : "%02X", msg->data[i]);
    }
    cJSON_AddStringToObject(ev, "raw", raw);

    add_decoded(cJSON_AddObjectToObject(ev, "data"), msg);
    return ev;
}
