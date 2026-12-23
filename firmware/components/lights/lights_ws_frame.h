/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef LIGHTS_WS_FRAME_H
#define LIGHTS_WS_FRAME_H

#define WS_FIN 0x80u
#define WS_MASKED 0x80u
#define WS_OPCODE_MASK 0x0Fu
#define WS_CONTROL_BIT 0x08u
#define WS_LENGTH_MASK 0x7Fu
#define WS_SHORT_LIMIT 125
#define WS_MEDIUM_LENGTH 126
#define WS_MEDIUM_LIMIT 0xFFFFu
#define WS_MEDIUM_BYTES 2
#define WS_LONG_LENGTH 127
#define WS_LONG_BYTES 8
#define WS_FIRST_BYTES 2
#define WS_BYTE_BITS 8

#endif
