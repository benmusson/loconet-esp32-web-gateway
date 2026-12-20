#include <stdarg.h>
#include <stdbool.h>
#include <stdio.h>

#include "loconet_json.h"

/* Decoding follows the LocoNet Personal Edition 1.0 specification. */

#define SLOT_FAST_CLOCK  0x7B
#define SLOT_PROGRAMMER  0x7C
#define SLOT_DATA_LEN    0x0E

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
    default:   return NULL;
    }
}

typedef struct {
    char *buf;
    size_t len;
    size_t pos;
    bool overflow;
} writer_t;

static void put(writer_t *w, const char *fmt, ...) {
    if (w->overflow) return;
    va_list ap;
    va_start(ap, fmt);
    int n = vsnprintf(w->buf + w->pos, w->len - w->pos, fmt, ap);
    va_end(ap);
    if (n < 0 || (size_t)n >= w->len - w->pos) {
        w->overflow = true;
    } else {
        w->pos += n;
    }
}

static const char *slot_state_name(uint8_t stat1) {
    switch ((stat1 >> 4) & 0x03) {
    case 0:  return "free";
    case 1:  return "common";
    case 2:  return "idle";
    default: return "in_use";
    }
}

static int speed_steps(uint8_t stat1) {
    switch (stat1 & 0x07) {
    case 2:  return 14;
    case 3:
    case 7:  return 128;
    default: return 28;
    }
}

static const char *bool_str(bool b) { return b ? "true" : "false"; }

static void put_slot_data(writer_t *w, const uint8_t *d) {
    /* E7/EF 0E SLOT STAT1 ADR SPD DIRF TRK SS2 ADR2 SND ID1 ID2 CHK */
    const uint8_t slot = d[2], stat = d[3], adr = d[4], spd = d[5], dirf = d[6];
    const uint8_t trk = d[7], ss2 = d[8], adr2 = d[9], snd = d[10], id1 = d[11], id2 = d[12];

    put(w, "\"slot\":%u", slot);
    if (slot == SLOT_FAST_CLOCK) { put(w, ",\"kind\":\"fast_clock\""); return; }
    if (slot == SLOT_PROGRAMMER) { put(w, ",\"kind\":\"programmer\""); return; }

    put(w, ",\"state\":\"%s\",\"speed_steps\":%d", slot_state_name(stat), speed_steps(stat));
    put(w, ",\"address\":%u,\"speed\":%u", (adr2 << 7) | adr, spd);
    put(w, ",\"direction\":\"%s\"", (dirf & 0x20) ? "reverse" : "forward");
    put(w, ",\"functions\":[%s,%s,%s,%s,%s,%s,%s,%s,%s]",
        bool_str(dirf & 0x10), bool_str(dirf & 0x01), bool_str(dirf & 0x02),
        bool_str(dirf & 0x04), bool_str(dirf & 0x08), bool_str(snd & 0x01),
        bool_str(snd & 0x02), bool_str(snd & 0x04), bool_str(snd & 0x08));
    put(w, ",\"track\":{\"power\":%s,\"running\":%s,\"loconet_1_1\":%s,\"programming_busy\":%s}",
        bool_str(trk & 0x01), bool_str(trk & 0x02), bool_str(trk & 0x04), bool_str(trk & 0x08));
    put(w, ",\"ss2\":%u,\"throttle_id\":%u", ss2, (id2 << 7) | id1);
}

static void put_decoded(writer_t *w, const LocoNetMessageRaw *m) {
    const uint8_t *d = m->data;
    const uint8_t n = m->size;

    switch ((LocoNetOPCode)m->opcode) {
    case LOCONET_OPC_LOCO_SPD:
        if (n >= 4) put(w, "\"slot\":%u,\"speed\":%u", d[1], d[2]);
        break;

    case LOCONET_OPC_LOCO_DIRF:
        if (n >= 4) {
            put(w, "\"slot\":%u,\"direction\":\"%s\"", d[1], (d[2] & 0x20) ? "reverse" : "forward");
            put(w, ",\"f0\":%s,\"f1\":%s,\"f2\":%s,\"f3\":%s,\"f4\":%s",
                bool_str(d[2] & 0x10), bool_str(d[2] & 0x01), bool_str(d[2] & 0x02),
                bool_str(d[2] & 0x04), bool_str(d[2] & 0x08));
        }
        break;

    case LOCONET_OPC_LOCO_SND:
        if (n >= 4) {
            put(w, "\"slot\":%u,\"f5\":%s,\"f6\":%s,\"f7\":%s,\"f8\":%s", d[1],
                bool_str(d[2] & 0x01), bool_str(d[2] & 0x02), bool_str(d[2] & 0x04), bool_str(d[2] & 0x08));
        }
        break;

    case LOCONET_OPC_SW_REQ: /* switch request */
    case LOCONET_OPC_SW_ACK: /* switch request with ack */
        if (n >= 4) {
            const unsigned address = (d[1] | ((d[2] & 0x0F) << 7)) + 1;
            put(w, "\"address\":%u,\"position\":\"%s\",\"output\":%s",
                address, (d[2] & 0x20) ? "closed" : "thrown", bool_str(d[2] & 0x10));
        }
        break;

    case LOCONET_OPC_SW_REP: /* switch report */
        if (n >= 4) {
            const unsigned address = (d[1] | ((d[2] & 0x0F) << 7)) + 1;
            if (d[2] & 0x40) {
                put(w, "\"address\":%u,\"report\":\"input\",\"input\":\"%s\",\"level\":%s",
                    address, (d[2] & 0x20) ? "closed" : "thrown", bool_str(d[2] & 0x10));
            } else {
                put(w, "\"address\":%u,\"report\":\"output\",\"closed_on\":%s,\"thrown_on\":%s",
                    address, bool_str(d[2] & 0x20), bool_str(d[2] & 0x10));
            }
        }
        break;

    case LOCONET_OPC_SW_STATE: /* switch state request */
        if (n >= 4) put(w, "\"address\":%u", (d[1] | ((d[2] & 0x0F) << 7)) + 1);
        break;

    case LOCONET_OPC_INPUT_REP: /* sensor report */
        if (n >= 4) {
            const unsigned address = ((((d[2] & 0x0F) << 7) | d[1]) << 1 | ((d[2] >> 5) & 1)) + 1;
            put(w, "\"address\":%u,\"state\":\"%s\"", address, (d[2] & 0x10) ? "occupied" : "free");
        }
        break;

    case LOCONET_OPC_LONG_ACK:
        if (n >= 4) put(w, "\"for_opcode\":\"0x%02X\",\"ack\":%u", d[1] | LOCONET_MASK_ANY_OPCODE, d[2]);
        break;

    case LOCONET_OPC_SLOT_STAT1:
        if (n >= 4) put(w, "\"slot\":%u,\"state\":\"%s\"", d[1], slot_state_name(d[2]));
        break;

    case LOCONET_OPC_MOVE_SLOTS:
        if (n >= 4) put(w, "\"source\":%u,\"destination\":%u", d[1], d[2]);
        break;

    case LOCONET_OPC_RQ_SL_DATA:
        if (n >= 4) put(w, "\"slot\":%u", d[1]);
        break;

    case LOCONET_OPC_LOCO_ADR:
        if (n >= 4) put(w, "\"address\":%u", (d[1] << 7) | d[2]);
        break;

    case LOCONET_OPC_SL_RD_DATA:
    case LOCONET_OPC_WR_SL_DATA:
        if (n >= 14 && d[1] == SLOT_DATA_LEN) put_slot_data(w, d);
        break;

    default:
        break;
    }
}

size_t loconet_packet_to_json(const LocoNetMessageRaw *msg, const char *dir, int64_t ts_ms,
                              char *out, size_t out_len) {
    writer_t w = { .buf = out, .len = out_len, .pos = 0, .overflow = false };
    const char *name = loconet_opcode_name(msg->opcode);

    put(&w, "{\"type\":\"loconet\",\"dir\":\"%s\",\"ts\":%lld,\"opcode\":\"0x%02X\"",
        dir, (long long)ts_ms, msg->opcode);
    if (name) put(&w, ",\"name\":\"%s\"", name);
    else put(&w, ",\"name\":null");

    put(&w, ",\"raw\":\"");
    for (uint8_t i = 0; i < msg->size && i < LOCONET_IO_BUFFER_SIZE; i++) {
        put(&w, i ? " %02X" : "%02X", msg->data[i]);
    }
    put(&w, "\",\"data\":{");
    put_decoded(&w, msg);
    put(&w, "}}");

    return w.overflow ? 0 : w.pos;
}
