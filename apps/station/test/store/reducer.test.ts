/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Event, Message } from '@loconet-web-gateway/api'
import { packet, snapshot } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import reducer, {
  FAILURE_LIMIT,
  initialState,
  LOG_LIMIT,
  type StationState,
} from '../../src/store/reducer'

const receivedAt = 1_700_000_000_000

function receive(state: StationState, ...messages: Message[]): StationState {
  return messages.reduce(
    (current, message) =>
      reducer(current, { type: 'message', message, receivedAt }),
    state
  )
}

function synced(): StationState {
  return receive(initialState, snapshot())
}

function packetEvent(ts: number, bytes?: string): Event {
  return { type: 'packet', packet: packet(ts, bytes) }
}

describe('reducer: snapshot', () => {
  it('replaces the layout state with the snapshot', () => {
    const state = synced()
    expect(state.snapshots).toBe(1)
    expect(state.power.state).toBe('on')
    expect(state.slots[5].address).toBe(3)
    expect(state.switches[12].direction).toBe('closed')
    expect(state.sensors[7].state).toBe('off')
    expect(state.throttles[3].state).toBe('in_use')
    expect(state.status?.system.partition).toBe('ota_0')
  })
  it('logs the snapshot packets with wall-clock times', () => {
    const state = synced()
    expect(state.log.map((entry) => entry.packet.ts)).toEqual([9_000, 9_500])
    expect(state.log[0].time).toBe(receivedAt - 1_000)
  })
  it('does not log the same packets twice after a reconnect', () => {
    const state = receive(
      synced(),
      packetEvent(11_000, 'B2 01 02 03'),
      snapshot({
        ts: 12_000,
        packets: [packet(9_500, 'A0 05 00 5A'), packet(11_000, 'B2 01 02 03')],
      })
    )
    expect(state.log.map((entry) => entry.packet.ts)).toEqual([
      9_000, 9_500, 11_000,
    ])
  })
  it('keeps the earlier log when the gateway restarted', () => {
    const state = receive(
      synced(),
      snapshot({ ts: 3_000, packets: [packet(2_000)] })
    )
    expect(state.log.map((entry) => entry.packet.ts)).toEqual([
      9_000, 9_500, 2_000,
    ])
  })
})

describe('reducer: packet log', () => {
  it(`keeps only the last ${LOG_LIMIT} log entries`, () => {
    const events = Array.from({ length: LOG_LIMIT + 10 }, (_, index) =>
      packetEvent(11_000 + index, `B0 ${index}`)
    )
    const state = receive(synced(), ...events)
    expect(state.log).toHaveLength(LOG_LIMIT)
    expect(state.log.at(-1)?.packet.ts).toBe(11_000 + LOG_LIMIT + 9)
    expect(state.log[0].packet.ts).toBe(11_010)
  })
  it('numbers log entries uniquely', () => {
    const state = receive(synced(), packetEvent(11_000), packetEvent(11_001))
    const ids = state.log.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('reducer: transmit results', () => {
  it('marks the bus echo of a message the gateway sent', () => {
    const state = receive(synced(), packetEvent(11_000, 'B0 01 20 6E'), {
      type: 'transmit',
      ts: 11_001,
      result: 'ok',
      packet: packet(11_000, 'B0 01 20 6E'),
    })
    expect(state.log).toHaveLength(3)
    expect(state.log.at(-1)).toMatchObject({ seenOnBus: true, transmit: 'ok' })
  })
  it('pairs an echo that arrives after the result', () => {
    const state = receive(
      synced(),
      {
        type: 'transmit',
        ts: 11_000,
        result: 'ok',
        packet: packet(11_000, 'B0 01 20 6E'),
      },
      packetEvent(11_001, 'B0 01 20 6E')
    )
    expect(state.log).toHaveLength(3)
    expect(state.log.at(-1)).toMatchObject({ seenOnBus: true, transmit: 'ok' })
  })
  it('logs failures as their own entries and remembers them', () => {
    const state = receive(synced(), packetEvent(11_000, 'B0 01 20 6E'), {
      type: 'transmit',
      ts: 11_001,
      result: 'bus_busy',
      packet: packet(11_001, 'B0 01 20 6E'),
    })
    expect(state.log).toHaveLength(4)
    expect(state.log.at(-1)).toMatchObject({
      seenOnBus: false,
      transmit: 'bus_busy',
    })
    expect(state.failures).toHaveLength(1)
  })
  it(`remembers at most ${FAILURE_LIMIT} failures until dismissed`, () => {
    const failures = Array.from(
      { length: FAILURE_LIMIT + 2 },
      (_, index): Event => ({
        type: 'transmit',
        ts: 11_000 + index,
        result: 'no_echo',
        packet: packet(11_000 + index),
      })
    )
    const state = receive(synced(), ...failures)
    expect(state.failures).toHaveLength(FAILURE_LIMIT)
    expect(reducer(state, { type: 'dismissFailures' }).failures).toEqual([])
  })
})

describe('reducer: other actions', () => {
  it('clears the log', () => {
    expect(reducer(synced(), { type: 'clearLog' }).log).toEqual([])
  })
})
