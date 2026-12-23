/* SPDX-License-Identifier: GPL-3.0-or-later */

#include "gateway.h"

#include <stdlib.h>

#include "api_map_layout.h"
#include "api_map_packet.h"
#include "api_map_throttle.h"
#include "board.h"
#include "device.h"
#include "esp_log.h"
#include "esp_mac.h"
#include "esp_random.h"
#include "freertos/FreeRTOS.h"
#include "freertos/queue.h"
#include "freertos/semphr.h"
#include "freertos/task.h"
#include "gateway_train.h"
#include "loconet_esp32.h"
#include "network_time.h"
#include "train_store.h"
#include "perf_counters.h"
#include "task_stacks.h"

#define GATEWAY_INBOX_SIZE 32
#define GATEWAY_TICK_MS 20
#define GATEWAY_TASK_PRIORITY 5
#define GATEWAY_THROTTLE_ID_MASK 0x3FFF

static const char *TAG = "gateway";

typedef enum GatewayInboundKind {
    GATEWAY_INBOUND_MESSAGE = 0,
    GATEWAY_INBOUND_TRANSMITTED,
} GatewayInboundKind;

typedef struct GatewayInbound {
    GatewayInboundKind kind;
    LocoNetMessageRaw message;
    LocoNetTransmitResult result;
    int64_t ts_ms;
} GatewayInbound;

typedef struct Gateway {
    LocoNet loconet;
    LocoNetEsp32 *port;
    GatewayState state;
    SemaphoreHandle_t lock;
    QueueHandle_t inbox;
    GatewayEventSink sink;
} Gateway;

static Gateway gateway;

GatewayState *gateway_lock(void) {
    xSemaphoreTake(gateway.lock, portMAX_DELAY);
    return &gateway.state;
}

void gateway_unlock(void) {
    xSemaphoreGive(gateway.lock);
}

const GatewayState *gateway_state(void) {
    return &gateway.state;
}

static void gateway_take(void) {
    gateway_lock();
}

const ApiMapLock gateway_read_lock = {.take = gateway_take, .give = gateway_unlock};

LocoNetSendResult gateway_send(const LocoNetMessageRaw *const message) {
    return loconet_send(&gateway.loconet, message);
}

LocoNetSendResult gateway_send_outbox(const ThrottleOutbox *const outbox) {
    LocoNetSendResult first_failure = LOCONET_SEND_QUEUED;
    for (uint8_t i = 0; i < outbox->count; i++) {
        const LocoNetSendResult result = gateway_send(&outbox->messages[i]);
        if (first_failure == LOCONET_SEND_QUEUED) first_failure = result;
    }
    return first_failure;
}

void gateway_emit(const ApiEvent *const event) {
    if (gateway.sink) gateway.sink(event);
}

ApiEvent *gateway_event_new(const ApiEventType type) {
    ApiEvent *const event = perf_calloc(PERF_TAG_EVENTS, 1, sizeof(ApiEvent));
    if (event) event->type = type;
    return event;
}

void gateway_emit_new(ApiEvent *const event) {
    if (!event) return;
    gateway_emit(event);
    perf_free(event);
}

void gateway_emit_throttle(const Throttle *const throttle) {
    ApiEvent *const event = gateway_event_new(API_EVENT_THROTTLE);
    if (event) api_map_throttle(throttle, &event->as.throttle.throttle);
    gateway_emit_new(event);
}

LocoNetStats gateway_loconet_stats(void) {
    return loconet_stats(&gateway.loconet);
}

static void gateway_queue(const GatewayInbound *const inbound) {
    if (xQueueSend(gateway.inbox, inbound, 0) != pdTRUE) ESP_LOGW(TAG, "Inbox full, message dropped");
}

static void gateway_receive(void *const context, const LocoNetMessageRaw *const message) {
    (void)context;
    const GatewayInbound inbound = {.kind = GATEWAY_INBOUND_MESSAGE, .message = *message, .ts_ms = device_uptime_ms()};
    gateway_queue(&inbound);
}

static void gateway_transmitted(
    void *const context,
    const LocoNetMessageRaw *const message,
    const LocoNetTransmitResult result
) {
    (void)context;
    const GatewayInbound inbound = {
        .kind = GATEWAY_INBOUND_TRANSMITTED,
        .message = *message,
        .result = result,
        .ts_ms = device_uptime_ms(),
    };
    gateway_queue(&inbound);
}

static bool gateway_layout_event(const LayoutChange *const change, ApiEvent *const out) {
    switch (change->kind) {
    case LAYOUT_CHANGE_POWER:
        out->type = API_EVENT_POWER;
        api_map_power(change->power, &out->as.power.power);
        return true;
    case LAYOUT_CHANGE_SLOT:
        out->type = API_EVENT_SLOT;
        api_map_slot(change->slot, &out->as.slot.slot);
        return true;
    case LAYOUT_CHANGE_SWITCH:
        out->type = API_EVENT_SWITCH;
        api_map_switch(change->switch_, &out->as.switch_.switch_);
        return true;
    case LAYOUT_CHANGE_SENSOR:
        out->type = API_EVENT_SENSOR;
        api_map_sensor(change->sensor, &out->as.sensor.sensor);
        return true;
    default:
        return false;
    }
}

static void gateway_emit_layout(const LayoutChanges *const changes) {
    for (uint8_t i = 0; i < changes->count; i++) {
        ApiEvent *const event = gateway_event_new(API_EVENT_POWER);
        if (event && !gateway_layout_event(&changes->items[i], event)) {
            perf_free(event);
            continue;
        }
        gateway_emit_new(event);
    }
}

static void gateway_emit_throttles(const ThrottleChanges changes) {
    for (size_t i = 0; i < THROTTLE_CAPACITY; i++) {
        if (changes & (1u << i)) gateway_emit_throttle(&gateway.state.throttles.throttles[i]);
    }
}

static void gateway_handle_message(const GatewayInbound *const inbound) {
    GatewayState *const state = &gateway.state;
    packets_add(&state->packets, &inbound->message, inbound->ts_ms);
    state->last_packet_ms = inbound->ts_ms;
    ApiEvent *const event = gateway_event_new(API_EVENT_PACKET);
    if (event) api_map_packet(&inbound->message, inbound->ts_ms, &event->as.packet.packet);
    gateway_emit_new(event);
    const LayoutChanges layout = layout_apply(&state->layout, &inbound->message, inbound->ts_ms);
    gateway_emit_layout(&layout);
    gateway_train_sensors(state, &layout, inbound->ts_ms);
    ThrottleOutbox outbox = {.count = 0};
    const ThrottleChanges throttles =
        throttle_table_message(&state->throttles, &inbound->message, inbound->ts_ms, &outbox);
    gateway_send_outbox(&outbox);
    gateway_emit_throttles(throttles);
}

static void gateway_handle_transmitted(const GatewayInbound *const inbound) {
    ApiEvent *const event = gateway_event_new(API_EVENT_TRANSMIT);
    if (event) api_map_transmit(&inbound->message, inbound->result, inbound->ts_ms, &event->as.transmit);
    gateway_emit_new(event);
    const ThrottleChanges throttles =
        throttle_table_transmitted(&gateway.state.throttles, &inbound->message, inbound->result, inbound->ts_ms);
    gateway_emit_throttles(throttles);
}

static void gateway_pulse_off(const SwitchPulse *const pulse) {
    const LocoNetMessageSwitchRequest request = {
        .address = pulse->address,
        .direction = pulse->direction,
        .output = LOCONET_SWITCH_OUTPUT_OFF,
    };
    LocoNetMessageRaw message;
    loconet_message_switch_request_encode(&request, &message);
    gateway_send(&message);
}

static void gateway_tick_pulses(GatewayState *const state, const int64_t now_ms) {
    uint8_t kept = 0;
    for (uint8_t i = 0; i < state->pulse_count; i++) {
        const SwitchPulse pulse = state->pulses[i];
        if (now_ms >= pulse.due_ms) {
            gateway_pulse_off(&pulse);
        } else {
            state->pulses[kept++] = pulse;
        }
    }
    state->pulse_count = kept;
}

static void gateway_tick_scan(GatewayState *const state, const int64_t now_ms) {
    SlotScan *const scan = &state->scan;
    if (scan->next == 0 || now_ms < scan->due_ms) return;
    const LocoNetMessageSlotDataRequest request = {.slot = scan->next};
    LocoNetMessageRaw message;
    loconet_message_slot_data_request_encode(&request, &message);
    scan->due_ms = now_ms + GATEWAY_SCAN_INTERVAL_MS;
    if (gateway_send(&message) != LOCONET_SEND_QUEUED) return;
    scan->next = scan->next == LAYOUT_SLOT_LAST ? 0 : (uint8_t)(scan->next + 1);
}

static void gateway_tick(const int64_t now_ms) {
    GatewayState *const state = &gateway.state;
    gateway_tick_pulses(state, now_ms);
    gateway_tick_scan(state, now_ms);
    gateway_train_tick(state, now_ms);
    ThrottleOutbox outbox = {.count = 0};
    const ThrottleChanges throttles = throttle_table_tick(&state->throttles, now_ms, &outbox);
    gateway_send_outbox(&outbox);
    gateway_emit_throttles(throttles);
}

static void gateway_handle(const GatewayInbound *const inbound) {
    if (inbound->kind == GATEWAY_INBOUND_MESSAGE) {
        gateway_handle_message(inbound);
    } else {
        gateway_handle_transmitted(inbound);
    }
}

static void gateway_task(void *const argument) {
    (void)argument;
    for (;;) {
        GatewayInbound inbound;
        const bool received = xQueueReceive(gateway.inbox, &inbound, pdMS_TO_TICKS(GATEWAY_TICK_MS)) == pdTRUE;
        gateway_lock();
        if (received) {
            const int64_t handled_us = perf_now_us();
            gateway_handle(&inbound);
            perf_time(PERF_TIMER_LOCONET_MESSAGE, handled_us);
        }
        const int64_t ticked_us = perf_now_us();
        gateway_tick(device_uptime_ms());
        perf_time(PERF_TIMER_GATEWAY_TICK, ticked_us);
        gateway_unlock();
    }
}

static uint16_t gateway_throttle_id(void) {
    uint8_t mac[6];
    esp_read_mac(mac, ESP_MAC_WIFI_STA);
    return (uint16_t)(((mac[4] << 8) | mac[5]) & GATEWAY_THROTTLE_ID_MASK);
}

static esp_err_t gateway_attach_port(void) {
    const LocoNetConfig config = {.on_message = gateway_receive, .on_transmitted = gateway_transmitted};
    loconet_init(&gateway.loconet, &config);
    const LocoNetEsp32Config port = {
        .uart_port = BOARD_LOCONET_UART,
        .tx_pin = BOARD_LOCONET_TX_PIN,
        .rx_pin = BOARD_LOCONET_RX_PIN,
        .tx_invert = BOARD_LOCONET_TX_INVERT,
        .rx_invert = BOARD_LOCONET_RX_INVERT,
    };
    return loconet_esp32_attach(&gateway.loconet, &port, &gateway.port);
}

esp_err_t gateway_start(const GatewayEventSink sink) {
    gateway.sink = sink;
    gateway.lock = xSemaphoreCreateMutex();
    gateway.inbox = xQueueCreate(GATEWAY_INBOX_SIZE, sizeof(GatewayInbound));
    if (!gateway.lock || !gateway.inbox) return ESP_ERR_NO_MEM;
    TrainConfig *const train = perf_malloc(PERF_TAG_TRAIN, sizeof(TrainConfig));
    if (!train) return ESP_ERR_NO_MEM;
    const bool train_saved = train_store_load(train);
    network_time_set_zone(train->schedule.time_zone);
    gateway_state_init(&gateway.state, gateway_throttle_id(), train, train_saved, esp_random());
    perf_free(train);
    const esp_err_t attached = gateway_attach_port();
    if (attached != ESP_OK) return attached;
    const BaseType_t created = xTaskCreate(
        gateway_task,
        task_table[TASK_GATEWAY].name,
        task_table[TASK_GATEWAY].stack,
        NULL,
        GATEWAY_TASK_PRIORITY,
        NULL
    );
    ESP_LOGI(TAG, "LocoNet started, throttle ID %u", gateway.state.throttles.throttle_id);
    return created == pdPASS ? ESP_OK : ESP_ERR_NO_MEM;
}
