/* SPDX-License-Identifier: GPL-3.0-or-later */

import { liveSocket, webSocketUrl } from '@loconet-web-gateway/ui'
import type { QueryClient } from '@tanstack/react-query'

import type { GatewayAction } from '../store'
import parseMessage from '../utils/parseMessage'
import { gatewayKeys } from './gatewayQueries'

const STATUS_EVERY_MS = 5_000
const SILENCE_MS = STATUS_EVERY_MS + 3_000

export interface LiveOptions {
  client: QueryClient
  dispatch: (action: GatewayAction) => void
}

/**
 * Open the gateway's event WebSocket and hand every message and connection change to `dispatch`,
 * which writes them into the query cache. The gateway sends a snapshot on each connection and
 * its status every 5 seconds, so a socket silent for longer is replaced. Every snapshot after the
 * first marks the fetched gateway queries stale, since a reconnect can follow a restart.
 * @returns A function that closes the socket.
 */
export default function connectLive({
  client,
  dispatch,
}: LiveOptions): () => void {
  let snapshots = 0
  return liveSocket({
    url: webSocketUrl('/api/events', location),
    silenceMs: SILENCE_MS,
    onMessage: (data) => {
      const message = parseMessage(data)
      if (!message) return
      dispatch({ type: 'message', message, receivedAt: Date.now() })
      if (message.type !== 'snapshot') return
      snapshots += 1
      if (snapshots > 1) client.invalidateQueries({ queryKey: gatewayKeys.all })
    },
    onStateChange: (state) => dispatch({ type: 'connection', state }),
  })
}
