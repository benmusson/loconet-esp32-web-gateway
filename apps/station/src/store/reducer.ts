/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Event, Packet, Snapshot } from '@loconet-web-gateway/api'
import {
  type GatewayAction,
  type GatewayState,
  gatewayReducer,
  initialGatewayState,
} from '@loconet-web-gateway/common'

import {
  hitsAfterSensor,
  hitsAfterSnapshot,
  restartedSince,
  type SensorHit,
} from './sensorHits'

export type TransmitEvent = Extract<Event, { type: 'transmit' }>
export type TransmitResult = TransmitEvent['result']

export interface LogEntry {
  id: number
  time: number
  packet: Packet
  seenOnBus: boolean
  transmit: TransmitResult | null
}

export interface StationState extends GatewayState {
  log: LogEntry[]
  nextEntryId: number
  failures: LogEntry[]
  sensorHits: readonly SensorHit[]
  historySince: number | null
}

export type StationAction =
  GatewayAction | { type: 'clearLog' } | { type: 'dismissFailures' }

export const LOG_LIMIT = 500
export const FAILURE_LIMIT = 5
const MATCH_WINDOW = 16

export const initialState: StationState = {
  ...initialGatewayState,
  log: [],
  nextEntryId: 1,
  failures: [],
  sensorHits: [],
  historySince: null,
}

function capped<T>(items: T[], limit: number): T[] {
  return items.length > limit ? items.slice(items.length - limit) : items
}

function appendEntries(
  state: StationState,
  entries: Omit<LogEntry, 'id'>[]
): StationState {
  const numbered = entries.map((entry, index) => ({
    ...entry,
    id: state.nextEntryId + index,
  }))
  return {
    ...state,
    log: capped([...state.log, ...numbered], LOG_LIMIT),
    nextEntryId: state.nextEntryId + entries.length,
  }
}

function wallTime(state: StationState, ts: number, receivedAt: number) {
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

function retainedLog(previous: StationState, snapshot: Snapshot): LogEntry[] {
  const first = snapshot.packets[0]
  const lastSeen = previous.log.at(-1)
  if (!first || !lastSeen || previous.clockOffset === null) return previous.log
  const sameRun = snapshot.ts >= lastSeen.packet.ts
  if (!sameRun) return previous.log
  return previous.log.filter((entry) => entry.packet.ts < first.ts)
}

function logSnapshot(
  previous: StationState,
  next: StationState,
  snapshot: Snapshot
): StationState {
  const offset = next.clockOffset ?? 0
  return appendEntries(
    { ...next, log: retainedLog(previous, snapshot) },
    snapshot.packets.map((packet) => ({
      time: packet.ts + offset,
      packet,
      seenOnBus: true,
      transmit: null,
    }))
  )
}

function logPacket(
  state: StationState,
  packet: Packet,
  receivedAt: number
): StationState {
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
  return appendEntries(state, [
    {
      time: wallTime(state, packet.ts, receivedAt),
      packet,
      seenOnBus: true,
      transmit: null,
    },
  ])
}

function logTransmit(
  state: StationState,
  event: TransmitEvent,
  receivedAt: number
): StationState {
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
  const appended = appendEntries(state, [
    {
      time: wallTime(state, event.ts, receivedAt),
      packet: event.packet,
      seenOnBus: false,
      transmit: event.result,
    },
  ])
  if (event.result === 'ok') return appended
  const failure = appended.log.at(-1) as LogEntry
  return {
    ...appended,
    failures: capped([...state.failures, failure], FAILURE_LIMIT),
  }
}

/**
 * The Command Station's state after an action: the gateway state from `gatewayReducer`, plus a
 * packet log of the last 500 entries that pairs each transmit result with the bus echo of the
 * same bytes, and the times sensors turned on since `historySince` (wall-clock ms), which starts
 * again when the gateway restarts.
 * @param state The current state.
 * @param action What happened.
 */
export default function reducer(
  state: StationState,
  action: StationAction
): StationState {
  if (action.type === 'clearLog') return { ...state, log: [] }
  if (action.type === 'dismissFailures') return { ...state, failures: [] }
  const next = gatewayReducer(state, action)
  if (action.type !== 'message') return next
  const { message, receivedAt } = action
  switch (message.type) {
    case 'snapshot':
      return logSnapshot(
        state,
        {
          ...next,
          sensorHits: hitsAfterSnapshot(state.sensorHits, message),
          historySince:
            state.historySince === null ||
            restartedSince(state.sensorHits, message)
              ? receivedAt
              : state.historySince,
        },
        message
      )
    case 'sensor':
      return {
        ...next,
        sensorHits: hitsAfterSensor(state.sensorHits, message.sensor),
      }
    case 'packet':
      return logPacket(next, message.packet, receivedAt)
    case 'transmit':
      return logTransmit(next, message, receivedAt)
    default:
      return next
  }
}
