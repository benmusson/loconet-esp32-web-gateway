/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_H
#define GATEWAY_H

#include "api_map_lock.h"
#include "api_types.h"
#include "esp_err.h"
#include "gateway_state.h"

/** @brief Receives every event the gateway produces. The event is gone once the sink returns. */
typedef void (*GatewayEventSink)(const ApiEvent *event);

/** @brief Start LocoNet on the board's port and the task that keeps the gateway state. */
esp_err_t gateway_start(GatewayEventSink sink);

/** @brief Lock the gateway state. Hold it briefly, and never across a call to gateway_lock(). */
GatewayState *gateway_lock(void);

void gateway_unlock(void);

/**
 * @brief The state, to be read only under gateway_read_lock: lists copy one entry at a time while holding it and send
 *        with it released.
 */
const GatewayState *gateway_state(void);

/** @brief The gateway lock, for the API's lists. */
extern const ApiMapLock gateway_read_lock;

LocoNetSendResult gateway_send(const LocoNetMessageRaw *message);

/** @brief Send every message in @p outbox. Returns the first result that wasn't LOCONET_SEND_QUEUED. */
LocoNetSendResult gateway_send_outbox(const ThrottleOutbox *outbox);

void gateway_emit(const ApiEvent *event);

/**
 * @brief The gateway's one event, blank and of @p type, to fill in and pass to gateway_emit(). It belongs to the
 *        gateway lock: call it, fill it and emit it while holding the lock.
 */
ApiEvent *gateway_event(ApiEventType type);

void gateway_emit_throttle(const Throttle *throttle);

LocoNetStats gateway_loconet_stats(void);

#endif
