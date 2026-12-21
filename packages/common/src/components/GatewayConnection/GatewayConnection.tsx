/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Store, useWebSocket, webSocketUrl } from '@loconet-web-gateway/ui'

import type { GatewayAction } from '../../store'
import parseMessage from '../../utils/parseMessage'

export interface GatewayConnectionProps {
  store: Store<unknown, GatewayAction>
}

/**
 * Keeps the event WebSocket open and feeds every message and connection change into a store
 * whose reducer handles `GatewayAction`s.
 */
export default function GatewayConnection({ store }: GatewayConnectionProps) {
  useWebSocket({
    url: webSocketUrl('/api/events', location),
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
