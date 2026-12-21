/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useEffect, useRef, useState } from 'react'

export type ConnectionState = 'connecting' | 'open' | 'closed'

export interface WebSocketOptions {
  url: string
  onMessage: (data: string) => void
  onStateChange?: (state: ConnectionState) => void
  keepAliveMs?: number
  keepAliveMessage?: string
  reconnectMs?: number
}

/**
 * Keep a WebSocket open: reconnect after it closes and send a keep-alive message on an interval,
 * so a server short of sockets does not close it as idle.
 * @returns The connection state.
 */
export default function useWebSocket({
  url,
  onMessage,
  onStateChange,
  keepAliveMs = 10_000,
  keepAliveMessage = 'ping',
  reconnectMs = 2_000,
}: WebSocketOptions): ConnectionState {
  const [state, setState] = useState<ConnectionState>('connecting')
  const handlers = useRef({ onMessage, onStateChange })
  handlers.current = { onMessage, onStateChange }

  useEffect(() => {
    let stopped = false
    let socket: WebSocket | undefined
    let keepAlive: ReturnType<typeof setInterval> | undefined
    let retry: ReturnType<typeof setTimeout> | undefined

    const report = (next: ConnectionState) => {
      setState(next)
      handlers.current.onStateChange?.(next)
    }

    const connect = () => {
      report('connecting')
      socket = new WebSocket(url)
      socket.onopen = () => {
        report('open')
        keepAlive = setInterval(
          () => socket?.send(keepAliveMessage),
          keepAliveMs
        )
      }
      socket.onmessage = (event) => {
        if (typeof event.data === 'string')
          handlers.current.onMessage(event.data)
      }
      socket.onclose = () => {
        clearInterval(keepAlive)
        if (stopped) return
        report('closed')
        retry = setTimeout(connect, reconnectMs)
      }
    }

    connect()
    return () => {
      stopped = true
      clearInterval(keepAlive)
      clearTimeout(retry)
      socket?.close()
    }
  }, [url, keepAliveMs, keepAliveMessage, reconnectMs])

  return state
}
