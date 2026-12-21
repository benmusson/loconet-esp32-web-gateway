/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useRef, useState } from 'react'

import liveSocket, {
  type ConnectionState,
  type LiveSocketOptions,
} from '../../utils/liveSocket'

export type { ConnectionState }

export type WebSocketOptions = Partial<LiveSocketOptions> &
  Pick<LiveSocketOptions, 'url' | 'onMessage'>

/**
 * Keep a WebSocket open with `liveSocket`: reconnected at once after a drop or a return to the
 * page, reported closed only once it stays down, with a keep-alive message on an interval.
 * @returns The connection state.
 */
export default function useWebSocket({
  url,
  onMessage,
  onStateChange,
  keepAliveMs,
  keepAliveMessage,
  reconnectMs,
  graceMs,
  silenceMs,
}: WebSocketOptions): ConnectionState {
  const [state, setState] = useState<ConnectionState>('connecting')
  const handlers = useRef({ onMessage, onStateChange })
  handlers.current = { onMessage, onStateChange }

  useEffect(
    () =>
      liveSocket({
        url,
        keepAliveMs,
        keepAliveMessage,
        reconnectMs,
        graceMs,
        silenceMs,
        onMessage: (data) => handlers.current.onMessage(data),
        onStateChange: (next) => {
          setState(next)
          handlers.current.onStateChange?.(next)
        },
      }),
    [url, keepAliveMs, keepAliveMessage, reconnectMs, graceMs, silenceMs]
  )

  return state
}
