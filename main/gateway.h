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

void gateway_emit_throttle(const Throttle *throttle);

LocoNetStats gateway_loconet_stats(void);

int64_t gateway_now_ms(void);

#endif
