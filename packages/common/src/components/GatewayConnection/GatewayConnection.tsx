/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Store, useWebSocket, webSocketUrl } from '@loconet-web-gateway/ui'

import type { GatewayAction } from '../../store'
import parseMessage from '../../utils/parseMessage'

const STATUS_EVERY_MS = 5_000
const SILENCE_MS = STATUS_EVERY_MS + 3_000

export interface GatewayConnectionProps {
  store: Store<unknown, GatewayAction>
}

/**
 * Keeps the event WebSocket open and feeds every message and connection change into a store
 * whose reducer handles `GatewayAction`s. The gateway sends a snapshot on each connection and its
 * status every 5 seconds, so a socket silent for longer than that is replaced.
 */
export default function GatewayConnection({ store }: GatewayConnectionProps) {
  useWebSocket({
    url: webSocketUrl('/api/events', location),
    silenceMs: SILENCE_MS,
    onMessage: (data) => {
      const message = parseMessage(data)
      if (message) {
        store.dispatch({ type: 'message', message, receivedAt: Date.now() })
      }
    },
    onStateChange: (state) => store.dispatch({ type: 'connection', state }),
  })
  return null
}
