/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Message } from '@loconet-web-gateway/api'
import { snapshot, train } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import trainReducer, {
  initialTrainState,
  type TrainAppState,
  ZONE_HISTORY,
} from '../../src/store/trainReducer'

function receive(state: TrainAppState, message: Message, receivedAt: number) {
  return trainReducer(state, { type: 'message', message, receivedAt })
}

function enter(state: TrainAppState, zone: number, at: number) {
  return receive(
    state,
    { type: 'train', train: train({ state: 'running', zone }) },
    at
  )
}

describe('trainReducer', () => {
  it('takes the train from the snapshot and notes when it arrived', () => {
    const state = receive(
      initialTrainState,
      snapshot({ train: train({ zone: 2 }) }),
      100
    )
    expect(state.train?.zone).toBe(2)
    expect(state.trainAt).toBe(100)
    expect(state.zoneEntries).toEqual([{ zone: 2, at: 100 }])
  })
  it('records each zone the train enters, once', () => {
    let state = receive(
      initialTrainState,
      snapshot({ train: train({ zone: 1 }) }),
      0
    )
    state = enter(state, 2, 5_000)
    state = enter(state, 2, 6_000)
    state = enter(state, 3, 9_000)
    expect(state.zoneEntries).toEqual([
      { zone: 1, at: 0 },
      { zone: 2, at: 5_000 },
      { zone: 3, at: 9_000 },
    ])
    expect(state.trainAt).toBe(9_000)
  })
  it('takes the train a write returned like an event', () => {
    const state = trainReducer(
      receive(initialTrainState, snapshot({ train: train({ zone: 1 }) }), 0),
      { type: 'trainResponse', train: train({ zone: 2 }), receivedAt: 4_000 }
    )
    expect(state.trainAt).toBe(4_000)
    expect(state.zoneEntries.at(-1)).toEqual({ zone: 2, at: 4_000 })
  })
  it('starts the history again with a new snapshot', () => {
    let state = receive(
      initialTrainState,
      snapshot({ train: train({ zone: 1 }) }),
      0
    )
    state = enter(state, 2, 5_000)
    state = receive(state, snapshot({ train: train({ zone: 6 }) }), 60_000)
    expect(state.zoneEntries).toEqual([{ zone: 6, at: 60_000 }])
  })
  it(`keeps the last ${ZONE_HISTORY} entries`, () => {
    let state = receive(
      initialTrainState,
      snapshot({ train: train({ zone: 1 }) }),
      0
    )
    for (let step = 1; step <= ZONE_HISTORY + 5; step++) {
      state = enter(state, (step % 8) + 1, step * 1_000)
    }
    expect(state.zoneEntries).toHaveLength(ZONE_HISTORY)
    expect(state.zoneEntries.at(-1)?.at).toBe((ZONE_HISTORY + 5) * 1_000)
  })
  it('remembers spots that saw the train arrive', () => {
    let state = receive(initialTrainState, snapshot(), 0)
    state = receive(
      state,
      {
        type: 'sensor',
        sensor: { address: 4, source: 'aux', state: 'on', updated_ms: 7_000 },
      },
      7_000
    )
    state = receive(
      state,
      {
        type: 'sensor',
        sensor: { address: 4, source: 'aux', state: 'off', updated_ms: 9_000 },
      },
      9_000
    )
    expect(state.spotsSeen).toEqual([{ address: 4, at: 7_000 }])
    expect(state.sensors[4].state).toBe('off')
  })
  it('remembers sections that saw the train while it ran', () => {
    const report = (address: number) => ({
      type: 'sensor' as const,
      sensor: {
        address,
        source: 'aux' as const,
        state: 'on' as const,
        updated_ms: 7_000,
      },
    })
    let state = receive(
      initialTrainState,
      snapshot({ train: train({ state: 'stopped' }) }),
      0
    )
    state = receive(state, report(3), 1_000)
    expect(state.sectionsRunning).toEqual([])
    state = receive(state, snapshot({ train: train({ state: 'running' }) }), 0)
    state = receive(state, report(12), 2_000)
    state = receive(state, report(12), 3_000)
    expect(state.sectionsRunning).toEqual([12])
  })
  it('keeps the gateway state from the common reducer', () => {
    const state = trainReducer(initialTrainState, {
      type: 'connection',
      state: 'open',
    })
    expect(state.connection).toBe('open')
    expect(state.zoneEntries).toEqual([])
  })
})

describe('trainReducer departures', () => {
  it('notes when the train leaves a platform, until it moves on', () => {
    let state = receive(
      initialTrainState,
      snapshot({ train: train({ state: 'boarding', zone: 2 }) }),
      0
    )
    expect(state.departure).toBeNull()
    state = receive(
      state,
      { type: 'train', train: train({ state: 'running', zone: 2 }) },
      4_000
    )
    expect(state.departure).toEqual({ zone: 2, at: 4_000 })
    state = enter(state, 3, 9_000)
    expect(state.departure).toBeNull()
  })
})
