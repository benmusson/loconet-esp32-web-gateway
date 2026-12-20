import { createContext, useCallback, useContext, useEffect, useReducer, useRef, type ReactNode } from 'react'
import { api } from './api'
import type { GatewayEvent, LocoNetEvent, Power, Sensor, Slot, Status, Switch, Throttle } from './types'

/*
 * Live gateway state: loaded over REST, then kept current by the /api/events WebSocket.
 * Every (re)connect reloads everything, so nothing is missed while disconnected.
 */

const MAX_PACKETS = 500

export interface PacketEntry extends LocoNetEvent {
  id: number
  received: number // Date.now() when it arrived
}

interface State {
  connected: boolean
  status: Status | null
  power: Power
  slots: Record<number, Slot>
  switches: Record<number, Switch>
  sensors: Record<number, Sensor>
  throttles: Record<number, Throttle>
  packets: PacketEntry[]
  nextPacketId: number
}

type Action =
  | { type: 'connected'; connected: boolean }
  | { type: 'status'; status: Status }
  | { type: 'snapshot'; power: Power; slots: Slot[]; switches: Switch[]; sensors: Sensor[]; throttles: Throttle[] }
  | { type: 'event'; event: GatewayEvent }
  | { type: 'throttle'; throttle: Throttle }
  | { type: 'throttle-removed'; address: number }
  | { type: 'clear-packets' }

const initial: State = {
  connected: false,
  status: null,
  power: { state: 'unknown', updated_ms: null },
  slots: {},
  switches: {},
  sensors: {},
  throttles: {},
  packets: [],
  nextPacketId: 1,
}

const byKey = <T,>(items: T[], key: (t: T) => number) =>
  Object.fromEntries(items.map((t) => [key(t), t])) as Record<number, T>

function strip<T extends { type: string; ts: number }>(e: T): Omit<T, 'type' | 'ts'> {
  const { type: _type, ts: _ts, ...rest } = e
  return rest
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'connected':
      return { ...state, connected: action.connected }
    case 'status':
      return { ...state, status: action.status }
    case 'snapshot':
      return {
        ...state,
        power: action.power,
        slots: byKey(action.slots, (s) => s.slot),
        switches: byKey(action.switches, (s) => s.address),
        sensors: byKey(action.sensors, (s) => s.address),
        throttles: byKey(action.throttles, (t) => t.address),
      }
    case 'throttle':
      return { ...state, throttles: { ...state.throttles, [action.throttle.address]: action.throttle } }
    case 'throttle-removed': {
      const { [action.address]: _gone, ...rest } = state.throttles
      return { ...state, throttles: rest }
    }
    case 'clear-packets':
      return { ...state, packets: [] }
    case 'event': {
      const e = action.event
      switch (e.type) {
        case 'loconet': {
          const entry: PacketEntry = { ...e, id: state.nextPacketId, received: Date.now() }
          const packets = [entry, ...state.packets]
          if (packets.length > MAX_PACKETS) packets.length = MAX_PACKETS
          return { ...state, packets, nextPacketId: state.nextPacketId + 1 }
        }
        case 'power':
          return { ...state, power: strip(e) }
        case 'slot':
          return { ...state, slots: { ...state.slots, [e.slot]: strip(e) as Slot } }
        case 'switch':
          return { ...state, switches: { ...state.switches, [e.address]: strip(e) } }
        case 'sensor':
          return { ...state, sensors: { ...state.sensors, [e.address]: strip(e) } }
        case 'throttle': {
          const t = strip(e) as Throttle
          if (t.state === 'idle') {
            const { [t.address]: _gone, ...rest } = state.throttles
            return { ...state, throttles: rest }
          }
          return { ...state, throttles: { ...state.throttles, [t.address]: t } }
        }
      }
      return state
    }
  }
}

interface Store extends State {
  dispatch: (a: Action) => void
  reload: () => Promise<void>
  refreshStatus: () => Promise<void>
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial)

  const refreshStatus = useCallback(async () => {
    try {
      dispatch({ type: 'status', status: await api.status() })
    } catch {
      /* offline; the connection indicator shows it */
    }
  }, [])

  const reload = useCallback(async () => {
    try {
      const [power, slots, switches, sensors, throttles] = await Promise.all([
        api.power(),
        api.slots(),
        api.switches(),
        api.sensors(),
        api.throttles(),
      ])
      dispatch({ type: 'snapshot', power, slots, switches, sensors, throttles })
    } catch {
      /* retried on the next reconnect */
    }
    refreshStatus()
  }, [refreshStatus])

  // WebSocket with automatic reconnect.
  const wsRef = useRef<WebSocket | null>(null)
  useEffect(() => {
    let closed = false
    let retry: ReturnType<typeof setTimeout> | undefined

    const connect = () => {
      const proto = location.protocol === 'https:' ? 'wss' : 'ws'
      const ws = new WebSocket(`${proto}://${location.host}/api/events`)
      wsRef.current = ws
      ws.onopen = () => {
        dispatch({ type: 'connected', connected: true })
        reload()
      }
      ws.onmessage = (m) => {
        try {
          dispatch({ type: 'event', event: JSON.parse(m.data) as GatewayEvent })
        } catch {
          /* ignore malformed frames */
        }
      }
      // Keep-alive: the gateway evicts its least recently used connection when it runs
      // out of sockets, so a WebSocket that only receives would be the first to go.
      const keepAlive = setInterval(() => ws.readyState === WebSocket.OPEN && ws.send('ping'), 10000)
      ws.onclose = () => {
        clearInterval(keepAlive)
        dispatch({ type: 'connected', connected: false })
        if (!closed) retry = setTimeout(connect, 2000)
      }
    }
    connect()

    return () => {
      closed = true
      clearTimeout(retry)
      wsRef.current?.close()
    }
  }, [reload])

  // Status (uptime, counters) isn't evented: poll it.
  useEffect(() => {
    const t = setInterval(refreshStatus, 5000)
    return () => clearInterval(t)
  }, [refreshStatus])

  return <StoreContext.Provider value={{ ...state, dispatch, reload, refreshStatus }}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const s = useContext(StoreContext)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}
