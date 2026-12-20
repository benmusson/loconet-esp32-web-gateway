#include "freertos/FreeRTOS.h"
#include "freertos/queue.h"
#include "freertos/task.h"
#include "esp_log.h"
#include "esp_timer.h"

#include "loconet.h"
#include "loconet_esp32.h"

#include "board.h"
#include "http_server.h"
#include "loconet_bridge.h"
#include "loconet_json.h"
#include "status_led.h"

static const char *TAG = "loconet";

#define RX_QUEUE_LEN 64
#define JSON_BUF_LEN 768

static QueueHandle_t s_rx_queue;
static LocoNetUartInterfaceHandle s_loconet;
static volatile loconet_bridge_stats_t s_stats = { .last_rx_ms = -1, .track_power = -1 };

static void track_power_update(const LocoNetMessageRaw *msg) {
    switch ((LocoNetOPCode)msg->opcode) {
    case LOCONET_OPC_GPON:  s_stats.track_power = 1; break;
    case LOCONET_OPC_GPOFF: s_stats.track_power = 0; break;
    case LOCONET_OPC_SL_RD_DATA:
        /* TRK byte, bit 0 = global track power */
        if (msg->size >= 14) s_stats.track_power = msg->data[7] & 0x01;
        break;
    default: break;
    }
}

/* Called from the LocoNet UART task (not an ISR). Keep it short. */
static void on_loconet_rx(LocoNetInterfaceHandle handle, LocoNetMessageRaw *message) {
    if (xQueueSend(s_rx_queue, message, 0) != pdTRUE) {
        s_stats.rx_dropped++;
    }
}

static void bridge_task(void *arg) {
    static char json[JSON_BUF_LEN];
    LocoNetMessageRaw msg;

    for (;;) {
        if (xQueueReceive(s_rx_queue, &msg, portMAX_DELAY) != pdTRUE) continue;

        const int64_t now_ms = esp_timer_get_time() / 1000;
        s_stats.rx_packets++;
        s_stats.last_rx_ms = now_ms;
        track_power_update(&msg);
        status_led_loconet_activity();

        size_t len = loconet_packet_to_json(&msg, "rx", now_ms, json, sizeof(json));
        if (len == 0) {
            ESP_LOGW(TAG, "Packet 0x%02X too large to encode", msg.opcode);
            continue;
        }
        ESP_LOGI(TAG, "%s", json);
        http_server_ws_broadcast(json, len);
    }
}

void loconet_bridge_start(void) {
    s_rx_queue = xQueueCreate(RX_QUEUE_LEN, sizeof(LocoNetMessageRaw));
    configASSERT(s_rx_queue);

    xTaskCreate(bridge_task, "loconet_bridge", 4096, NULL, 5, NULL);

    LocoNetUartConfig cfg = {
        .uart_port = BOARD_LN_UART,
        .tx_pin = BOARD_LN_TX_PIN,
        .rx_pin = BOARD_LN_RX_PIN,
        .tx_invert = BOARD_LN_TX_INVERT,
        .rx_invert = BOARD_LN_RX_INVERT,
    };
    s_loconet = loconet_uart_start(cfg);
    loconet_interface_register_cb_read((LocoNetInterfaceHandle)s_loconet, on_loconet_rx);
}

void loconet_bridge_get_stats(loconet_bridge_stats_t *stats) {
    stats->rx_packets = s_stats.rx_packets;
    stats->rx_dropped = s_stats.rx_dropped;
    stats->last_rx_ms = s_stats.last_rx_ms;
    stats->track_power = s_stats.track_power;
}
