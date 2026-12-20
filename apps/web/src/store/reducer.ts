import type { ConnectionState } from '@esp32-web/ui'
import type {
  Event,
  Message,
  Packet,
  Power,
  Sensor,
  Slot,
  Snapshot,
  Status,
  Switch,
  Throttle,
} from '@loconet-gateway/api'

export type TransmitEvent = Extract<Event, { type: 'transmit' }>
export type TransmitResult = TransmitEvent['result']

export interface LogEntry {
  id: number
  time: number
  packet: Packet
  seenOnBus: boolean
  transmit: TransmitResult | null
}

export interface GatewayState {
  connection: ConnectionState
  snapshots: number
  clockOffset: number | null
  status: Status | null
  power: Power
  slots: Record<number, Slot>
  switches: Record<number, Switch>
  sensors: Record<number, Sensor>
  throttles: Record<number, Throttle>
  log: LogEntry[]
  nextEntryId: number
  failures: LogEntry[]
}

export type GatewayAction =
  | { type: 'connection'; state: ConnectionState }
  | { type: 'message'; message: Message; receivedAt: number }
  | { type: 'throttleResponse'; throttle: Throttle }
  | { type: 'clearLog' }
  | { type: 'dismissFailures' }

export const LOG_LIMIT = 500
export const FAILURE_LIMIT = 5
const MATCH_WINDOW = 16

export const initialState: GatewayState = {
  connection: 'connecting',
  snapshots: 0,
  clockOffset: null,
  status: null,
  power: { state: 'unknown', updated_ms: null },
  slots: {},
  switches: {},
  sensors: {},
  throttles: {},
  log: [],
  nextEntryId: 1,
  failures: [],
}

function keyed<T>(items: T[], key: (item: T) => number): Record<number, T> {
  return Object.fromEntries(items.map((item) => [key(item), item]))
}

function withThrottle(
  throttles: Record<number, Throttle>,
  throttle: Throttle
): Record<number, Throttle> {
  if (throttle.state !== 'released') {
    return { ...throttles, [throttle.address]: throttle }
  }
  const { [throttle.address]: _released, ...rest } = throttles
  return rest
}

function capped<T>(items: T[], limit: number): T[] {
  return items.length > limit ? items.slice(items.length - limit) : items
}

function appendEntries(
  state: GatewayState,
  entries: Omit<LogEntry, 'id'>[]
): Pick<GatewayState, 'log' | 'nextEntryId'> {
  const numbered = entries.map((entry, index) => ({
    ...entry,
    id: state.nextEntryId + index,
  }))
  return {
    log: capped([...state.log, ...numbered], LOG_LIMIT),
    nextEntryId: state.nextEntryId + entries.length,
  }
}

function wallTime(state: GatewayState, ts: number, receivedAt: number) {
  return state.clockOffset === null ? receivedAt : ts + state.clockOffset
}

function findRecent(
  log: LogEntry[],
  matches: (entry: LogEntry) => boolean
): number {
  const start = Math.max(0, log.length - MATCH_WINDOW)
  for (let index = log.length - 1; index >= start; index--) {
    if (matches(log[index])) return index
  }
  return -1
}

function replaceEntry(log: LogEntry[], index: number, entry: LogEntry) {
  return log.map((existing, at) => (at === index ? entry : existing))
}

function retainedLog(state: GatewayState, snapshot: Snapshot): LogEntry[] {
  const first = snapshot.packets[0]
  const lastSeen = state.log.at(-1)
  if (!first || !lastSeen || state.clockOffset === null) return state.log
  const sameRun = snapshot.ts >= lastSeen.packet.ts
  if (!sameRun) return state.log
  return state.log.filter((entry) => entry.packet.ts < first.ts)
}

function applySnapshot(
  state: GatewayState,
  snapshot: Snapshot,
  receivedAt: number
): GatewayState {
  const clockOffset = receivedAt - snapshot.ts
  const kept = { ...state, log: retainedLog(state, snapshot), clockOffset }
  return {
    ...kept,
    ...appendEntries(
      kept,
      snapshot.packets.map((packet) => ({
        time: packet.ts + clockOffset,
        packet,
        seenOnBus: true,
        transmit: null,
      }))
    ),
    snapshots: state.snapshots + 1,
    status: snapshot.status,
    power: snapshot.power,
    slots: keyed(snapshot.slots, (slot) => slot.slot),
    switches: keyed(snapshot.switches, (item) => item.address),
    sensors: keyed(snapshot.sensors, (sensor) => sensor.address),
    throttles: keyed(
      snapshot.throttles.filter((throttle) => throttle.state !== 'released'),
      (throttle) => throttle.address
    ),
  }
}

function applyPacket(
  state: GatewayState,
  packet: Packet,
  receivedAt: number
): GatewayState {
  const sentFirst = findRecent(
    state.log,
    (entry) =>
      !entry.seenOnBus &&
      entry.transmit === 'ok' &&
      entry.packet.bytes === packet.bytes
  )
  if (sentFirst >= 0) {
    const entry = { ...state.log[sentFirst], seenOnBus: true }
    return { ...state, log: replaceEntry(state.log, sentFirst, entry) }
  }
  return {
    ...state,
    ...appendEntries(state, [
      {
        time: wallTime(state, packet.ts, receivedAt),
        packet,
        seenOnBus: true,
        transmit: null,
      },
    ]),
  }
}

function applyTransmit(
  state: GatewayState,
  event: TransmitEvent,
  receivedAt: number
): GatewayState {
  if (event.result === 'ok') {
    const echo = findRecent(
      state.log,
      (entry) =>
        entry.seenOnBus &&
        entry.transmit === null &&
        entry.packet.bytes === event.packet.bytes
    )
    if (echo >= 0) {
      const entry = { ...state.log[echo], transmit: event.result }
      return { ...state, log: replaceEntry(state.log, echo, entry) }
    }
  }
  const entry = {
    time: wallTime(state, event.ts, receivedAt),
    packet: event.packet,
    seenOnBus: false,
    transmit: event.result,
  }
  const appended = { ...state, ...appendEntries(state, [entry]) }
  if (event.result === 'ok') return appended
  const failure = appended.log.at(-1) as LogEntry
  return {
    ...appended,
    failures: capped([...state.failures, failure], FAILURE_LIMIT),
  }
}

function applyEvent(
  state: GatewayState,
  event: Event,
  receivedAt: number
): GatewayState {
  switch (event.type) {
    case 'packet':
      return applyPacket(state, event.packet, receivedAt)
    case 'transmit':
      return applyTransmit(state, event, receivedAt)
    case 'power':
      return { ...state, power: event.power }
    case 'slot':
      return {
        ...state,
        slots: { ...state.slots, [event.slot.slot]: event.slot },
      }
    case 'switch':
      return {
        ...state,
        switches: { ...state.switches, [event.switch.address]: event.switch },
      }
    case 'sensor':
      return {
        ...state,
        sensors: { ...state.sensors, [event.sensor.address]: event.sensor },
      }
    case 'throttle':
      return {
        ...state,
        throttles: withThrottle(state.throttles, event.throttle),
      }
    case 'status':
      return { ...state, status: event.status }
  }
}

function applyThrottleResponse(
  state: GatewayState,
  throttle: Throttle
): GatewayState {
  const current = state.throttles[throttle.address]
  const outdated =
    throttle.state === 'requesting' &&
    (current?.state === 'claiming' || current?.state === 'in_use')
  if (outdated) return state
  return { ...state, throttles: withThrottle(state.throttles, throttle) }
}

/**
 * The gateway state after an action. A snapshot replaces the layout state; events update it; the
 * packet log keeps the last 500 entries and pairs each transmit result with the bus echo of the
 * same bytes.
 * @param state The current state.
 * @param action What happened.
 */
export default function reducer(
  state: GatewayState,
  action: GatewayAction
): GatewayState {
  switch (action.type) {
    case 'connection':
      return { ...state, connection: action.state }
    case 'message':
      return action.message.type === 'snapshot'
        ? applySnapshot(state, action.message, action.receivedAt)
        : applyEvent(state, action.message, action.receivedAt)
    case 'throttleResponse':
      return applyThrottleResponse(state, action.throttle)
    case 'clearLog':
      return { ...state, log: [] }
    case 'dismissFailures':
      return { ...state, failures: [] }
  }
}
