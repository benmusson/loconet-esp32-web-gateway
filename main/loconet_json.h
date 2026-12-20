#pragma once

#include <stdint.h>

#include "cJSON.h"
#include "loconet.h"  /* includes loconet_message.h; including that first breaks */

/* LocoNet opcode name, e.g. "OPC_LOCO_SPD", or NULL if unknown. */
const char *loconet_opcode_name(uint8_t opcode);

const char *loconet_slot_state_name(LocoNetSlotState state);

/* Add decoded slot fields (state, address, speed, direction, functions, ...) to obj.
 * f9_12 holds F9..F12 in bits 0..3, or -1 if unknown (functions array then has 9 entries). */
void loconet_slot_add_fields(cJSON *obj, const LocoNetMessageSlotData *slot, int f9_12);

/* One packet as a JSON event:
 *   {"type":"loconet","dir":"rx","ts":<ms>,"opcode":"0xA0","name":"OPC_LOCO_SPD",
 *    "raw":"A0 0D 26 74","data":{...decoded fields...}}
 * Caller owns the result (cJSON_Delete). */
cJSON *loconet_packet_to_cjson(const LocoNetMessageRaw *msg, const char *dir, int64_t ts_ms);
