/* SPDX-License-Identifier: GPL-3.0-or-later */

#ifndef GATEWAY_H
#define GATEWAY_H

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

/** @brief A copy of the state, taken under the lock, to encode without holding it. The caller frees it; NULL when out
 * of memory. */
GatewayState *gateway_copy(void);

LocoNetSendResult gateway_send(const LocoNetMessageRaw *message);

/** @brief Send every message in @p outbox. Returns the first result that wasn't LOCONET_SEND_QUEUED. */
LocoNetSendResult gateway_send_outbox(const ThrottleOutbox *outbox);

void gateway_emit(const ApiEvent *event);

/** @brief A blank event of @p type on the heap, off the caller's stack, to fill in and pass to gateway_emit_new(). */
ApiEvent *gateway_event_new(ApiEventType type);

/** @brief Emit an event from gateway_event_new() and free it. Does nothing with NULL, as when out of memory. */
void gateway_emit_new(ApiEvent *event);

void gateway_emit_throttle(const Throttle *throttle);

LocoNetStats gateway_loconet_stats(void);

#endif
