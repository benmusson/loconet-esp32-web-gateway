#pragma once

#include <stddef.h>
#include <stdint.h>

#include "loconet.h"  /* includes loconet_message.h; including that first breaks */

/* LocoNet opcode name, e.g. "OPC_LOCO_SPD", or NULL if unknown. */
const char *loconet_opcode_name(uint8_t opcode);

/* Render one packet as a JSON event object:
 *   {"type":"loconet","dir":"rx","ts":<ms>,"opcode":"0xA0","name":"OPC_LOCO_SPD",
 *    "raw":"A0 0D 26 74","data":{...decoded fields...}}
 * Returns the length written (excluding NUL), or 0 if it didn't fit. */
size_t loconet_packet_to_json(const LocoNetMessageRaw *msg, const char *dir, int64_t ts_ms,
                              char *out, size_t out_len);
