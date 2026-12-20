#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

#include "freertos/FreeRTOS.h"
#include "freertos/queue.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "esp_timer.h"

#include "loconet.h"
#include "loconet_esp32.h"

#include "board.h"
#include "http_server.h"
#include "layout_state.h"
#include "loconet_bridge.h"
#include "loconet_json.h"
#include "status_led.h"
#include "throttles.h"

static const char *TAG = "loconet";

#define QUEUE_LEN               128
#define TICK_MS                 250     /* throttle timeouts / keep-alive */
#define SLOT_REQUEST_INTERVAL   30000   /* don't re-request the same unknown slot more often */

typedef struct {
    LocoNetMessageRaw msg;
    bool tx;            /* sent by us (verified echo) rather than received */
} queued_packet_t;

static QueueHandle_t s_queue;
static LocoNetUartInterfaceHandle s_loconet;
static volatile loconet_bridge_stats_t s_stats = { .last_rx_ms = -1 };
static int64_t s_slot_requested_ms[LOCONET_SLOT_MAX + 1];

static void broadcast_change(const char *json, size_t len) {
    /* Debug level: at 115200 baud a slot event takes ~30 ms to print, which stalled
     * the bridge and overflowed the queue during bursts of replies. */
    ESP_LOGD(TAG, "%s", json);
    http_server_ws_broadcast(json, len);
}

static void enqueue(LocoNetMessageRaw *message, bool tx) {
    queued_packet_t item = { .msg = *message, .tx = tx };
    if (xQueueSend(s_queue, &item, 0) != pdTRUE) s_stats.rx_dropped++;
}

/* Read callback: runs on the LocoNet UART task. Keep it short. */
static void on_loconet_rx(LocoNetInterfaceHandle handle, LocoNetMessageRaw *message) {
    enqueue(message, false);
}

/* Write callback: runs on whichever task sent the message, after its echo was verified. */
static void on_loconet_tx(LocoNetInterfaceHandle handle, LocoNetMessageRaw *message) {
    enqueue(message, true);
}

LocoNetSendStatus loconet_bridge_send(LocoNetMessageRaw *message) {
    if (!s_loconet) return LOCONET_SEND_ERROR;
    return loconet_message_send((LocoNetInterfaceHandle)s_loconet, message);
}

LocoNetInterfaceHandle loconet_bridge_interface(void) {
    return (LocoNetInterfaceHandle)s_loconet;
}

/* Loco messages for a slot we have no data for: ask the command station for it,
 * so the slot shows up in the layout state. */
static void maybe_request_slot(const LocoNetMessageRaw *msg, int64_t now_ms) {
    switch ((LocoNetOPCode)msg->opcode) {
    case LOCONET_OPC_LOCO_SPD:
    case LOCONET_OPC_LOCO_DIRF:
    case LOCONET_OPC_LOCO_SND:
    case LOCONET_OPC_SLOT_STAT1:
        break;
    default:
        return;
    }
    const uint8_t slot = msg->data[1];
    if (slot == 0 || slot > LOCONET_SLOT_MAX || layout_state_slot_known(slot)) return;
    if (s_slot_requested_ms[slot] && now_ms - s_slot_requested_ms[slot] < SLOT_REQUEST_INTERVAL) return;

    s_slot_requested_ms[slot] = now_ms;
    const LocoNetMessageRequestSlotData rq = { .slot = slot };
    LocoNetMessageRaw raw = loconet_message_request_slot_data_serialize(&rq);
    LocoNetSendStatus st = loconet_bridge_send(&raw);
    ESP_LOGI(TAG, "Requested data for unknown slot %u: %s", slot, loconet_send_status_to_string(st));
}

static void handle_packet(const queued_packet_t *item, int64_t now_ms) {
    if (!item->tx) {
        s_stats.rx_packets++;
        s_stats.last_rx_ms = now_ms;
    }
    status_led_loconet_activity();

    /* Raw packet event first, then any state-change events it causes. */
    cJSON *ev = loconet_packet_to_cjson(&item->msg, item->tx ? "tx" : "rx", now_ms);
    char *json = ev ? cJSON_PrintUnformatted(ev) : NULL;
    cJSON_Delete(ev);
    if (json) {
        ESP_LOGD(TAG, "%s", json);
        http_server_ws_broadcast(json, strlen(json));
        free(json);
    }

    layout_state_handle(&item->msg, now_ms);
    if (!item->tx) {
        throttles_handle_message(&item->msg, now_ms);
        maybe_request_slot(&item->msg, now_ms);
    }
}

static void bridge_task(void *arg) {
    queued_packet_t item;
    int64_t last_tick_ms = 0;

    for (;;) {
        const bool got = xQueueReceive(s_queue, &item, pdMS_TO_TICKS(TICK_MS)) == pdTRUE;
        const int64_t now_ms = esp_timer_get_time() / 1000;

        if (got) handle_packet(&item, now_ms);

        if (now_ms - last_tick_ms >= TICK_MS) {
            last_tick_ms = now_ms;
            throttles_tick(now_ms);
        }
    }
}

void loconet_bridge_start(void) {
    layout_state_init(broadcast_change);

    s_queue = xQueueCreate(QUEUE_LEN, sizeof(queued_packet_t));
    configASSERT(s_queue);

    LocoNetUartConfig cfg = {
        .uart_port = BOARD_LN_UART,
        .tx_pin = BOARD_LN_TX_PIN,
        .rx_pin = BOARD_LN_RX_PIN,
        .tx_invert = BOARD_LN_TX_INVERT,
        .rx_invert = BOARD_LN_RX_INVERT,
    };
    s_loconet = loconet_uart_start(cfg);
    loconet_interface_register_cb_read((LocoNetInterfaceHandle)s_loconet, on_loconet_rx);
    loconet_interface_register_cb_write((LocoNetInterfaceHandle)s_loconet, on_loconet_tx);

    throttles_init((LocoNetInterfaceHandle)s_loconet, broadcast_change);

    xTaskCreate(bridge_task, "loconet_bridge", 6144, NULL, 5, NULL);
}

void loconet_bridge_get_stats(loconet_bridge_stats_t *stats) {
    stats->rx_packets = s_stats.rx_packets;
    stats->rx_dropped = s_stats.rx_dropped;
    stats->last_rx_ms = s_stats.last_rx_ms;

    LocoNetUartStats u = { 0 };
    if (s_loconet) loconet_uart_stats_get(s_loconet, &u);
    stats->tx_packets = u.tx_packets;
    stats->tx_failed = u.tx_failed;
    stats->collisions = u.collisions;
    stats->rx_bad_checksum = u.rx_bad_checksum;
}
