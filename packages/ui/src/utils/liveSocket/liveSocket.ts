/* SPDX-License-Identifier: GPL-3.0-or-later */
export type ConnectionState = 'connecting' | 'open' | 'closed'

export interface LiveSocketOptions {
  url: string
  onMessage: (data: string) => void
  onStateChange: (state: ConnectionState) => void
  keepAliveMs?: number
  keepAliveMessage?: string
  reconnectMs?: number
  graceMs?: number
  silenceMs?: number
}

const WAKE_EVENTS = ['pageshow', 'online', 'focus'] as const

function pageVisible(): boolean {
  return document.visibilityState === 'visible'
}

/**
 * Keeps a WebSocket open for as long as the page wants it. A dropped socket is opened again at
 * once, then every `reconnectMs`, and is only reported closed once it has stayed down for
 * `graceMs`, so a short drop never shows as offline. Coming back to the page (from the background,
 * the back-forward cache or a lost network) checks the socket straight away instead of waiting for
 * a retry, and with `silenceMs` a socket that has heard nothing for that long while the page is
 * shown is taken as dead and replaced. A keep-alive message goes out every `keepAliveMs`, so a
 * server short of sockets does not close it as idle.
 * @returns A function that closes the socket and stops reconnecting.
 */
export default function liveSocket({
  url,
  onMessage,
  onStateChange,
  keepAliveMs = 10_000,
  keepAliveMessage = 'ping',
  reconnectMs = 2_000,
  graceMs = 3_000,
  silenceMs,
}: LiveSocketOptions): () => void {
  let socket: WebSocket | null = null
  let state: ConnectionState | null = null
  let stopped = false
  let lastHeard = Date.now()
  let downSince: number | null = null
  let keepAlive: ReturnType<typeof setInterval> | undefined
  let retry: ReturnType<typeof setTimeout> | undefined
  let grace: ReturnType<typeof setTimeout> | undefined
  let watchdog: ReturnType<typeof setTimeout> | undefined

  const report = (next: ConnectionState) => {
    if (next === state) return
    state = next
    onStateChange(next)
  }

  const graceOver = () =>
    downSince !== null && Date.now() - downSince >= graceMs

  const silent = () =>
    silenceMs !== undefined && Date.now() - lastHeard >= silenceMs

  const watch = () => {
    clearTimeout(watchdog)
    if (silenceMs === undefined) return
    watchdog = setTimeout(() => {
      if (pageVisible() && silent()) reconnect()
      else watch()
    }, silenceMs)
  }

  const drop = (current: WebSocket) => {
    current.onopen = null
    current.onmessage = null
    current.onclose = null
    current.close()
  }

  const lost = () => {
    clearInterval(keepAlive)
    clearTimeout(watchdog)
    socket = null
    if (downSince === null) {
      downSince = Date.now()
      grace = setTimeout(() => report('closed'), graceMs)
      connect()
      return
    }
    if (graceOver()) report('closed')
    retry = setTimeout(connect, reconnectMs)
  }

  const connect = () => {
    clearTimeout(retry)
    if (!graceOver()) report('connecting')
    const current = new WebSocket(url)
    socket = current
    current.onopen = () => {
      clearTimeout(grace)
      downSince = null
      lastHeard = Date.now()
      report('open')
      keepAlive = setInterval(() => current.send(keepAliveMessage), keepAliveMs)
      watch()
    }
    current.onmessage = (event) => {
      lastHeard = Date.now()
      watch()
      if (typeof event.data === 'string') onMessage(event.data)
    }
    current.onclose = () => {
      if (!stopped && socket === current) lost()
    }
  }

  const reconnect = () => {
    const current = socket
    if (current) {
      drop(current)
      lost()
    } else {
      connect()
    }
  }

  const wake = () => {
    if (stopped || !pageVisible()) return
    if (socket === null) {
      reconnect()
      return
    }
    const open = socket.readyState === WebSocket.OPEN
    if (!open && socket.readyState !== WebSocket.CONNECTING) reconnect()
    else if (open && silent()) reconnect()
  }

  document.addEventListener('visibilitychange', wake)
  for (const name of WAKE_EVENTS) window.addEventListener(name, wake)
  connect()

  return () => {
    stopped = true
    document.removeEventListener('visibilitychange', wake)
    for (const name of WAKE_EVENTS) window.removeEventListener(name, wake)
    clearInterval(keepAlive)
    clearTimeout(retry)
    clearTimeout(grace)
    clearTimeout(watchdog)
    if (socket) drop(socket)
  }
}
