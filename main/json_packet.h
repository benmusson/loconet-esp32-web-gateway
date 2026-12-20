/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef JSON_PACKET_H
#define JSON_PACKET_H

#include "cJSON.h"
#include "packets.h"

cJSON *json_packet(const Packet *packet);

const char *json_transmit_result_name(LocoNetTransmitResult result);

cJSON *json_packets(const Packets *packets);

cJSON *json_transmit(const LocoNetMessageRaw *message, LocoNetTransmitResult result, int64_t ts_ms);

#endif
