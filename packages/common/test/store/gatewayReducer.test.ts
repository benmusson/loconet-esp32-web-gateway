/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Message } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import gatewayReducer, {
  type GatewayState,
  initialGatewayState,
} from '../../src/store/gatewayReducer'
import { lights, packet, snapshot, throttle, train } from '../fixtures'

const receivedAt = 1_700_000_000_000

function receive(state: GatewayState, ...messages: Message[]): GatewayState {
  return messages.reduce(
    (current, message) =>
      gatewayReducer(current, { type: 'message', message, receivedAt }),
    state
  )
}

function synced(): GatewayState {
  return receive(initialGatewayState, snapshot())
}

describe('gatewayReducer: snapshot', () => {
  it('replaces the state with the snapshot', () => {
    const state = synced()
    expect(state.snapshots).toBe(1)
    expect(state.power.state).toBe('on')
    expect(state.slots[5].address).toBe(3)
    expect(state.switches[12].direction).toBe('closed')
    expect(state.sensors[7].state).toBe('off')
    expect(state.throttles[3].state).toBe('in_use')
    expect(state.train?.state).toBe('stopped')
    expect(state.status?.system.partition).toBe('ota_0')
  })
  it('sets the clock offset from the snapshot time', () => {
    expect(synced().clockOffset).toBe(receivedAt - 10_000)
  })
  it('drops what a new snapshot no longer has', () => {
    const state = receive(
      synced(),
      snapshot({ ts: 20_000, throttles: [], switches: [], packets: [] })
    )
    expect(state.throttles).toEqual({})
    expect(state.switches).toEqual({})
  })
  it('keeps state it does not know about', () => {
    const extended = { ...initialGatewayState, extra: 7 }
    const next = gatewayReducer(extended, {
      type: 'message',
      message: snapshot(),
      receivedAt,
    })
    expect(next.extra).toBe(7)
  })
})

describe('gatewayReducer: events', () => {
  it('updates power, switches and sensors', () => {
    const state = receive(
      synced(),
      { type: 'power', power: { state: 'off', updated_ms: 11_000 } },
      {
        type: 'switch',
        switch: { address: 12, direction: 'thrown', updated_ms: 11_000 },
      },
      {
        type: 'sensor',
        sensor: { address: 9, source: 'switch', state: 'on', updated_ms: 1 },
      }
    )
    expect(state.power.state).toBe('off')
    expect(state.switches[12].direction).toBe('thrown')
    expect(state.sensors[9].state).toBe('on')
    expect(state.sensors[7].state).toBe('off')
  })
  it('adds, updates and removes throttles', () => {
    const state = receive(
      synced(),
      {
        type: 'throttle',
        throttle: throttle({ address: 7, state: 'requesting' }),
      },
      {
        type: 'throttle',
        throttle: throttle({ address: 3, state: 'released' }),
      }
    )
    expect(state.throttles[7].state).toBe('requesting')
    expect(state.throttles[3]).toBeUndefined()
  })
  it('replaces the train with each train event', () => {
    const running = train({ state: 'running', zone: 2, next_zone: 3 })
    expect(receive(synced(), { type: 'train', train: running }).train).toBe(
      running
    )
  })
  it('ignores packets', () => {
    const state = synced()
    expect(receive(state, { type: 'packet', packet: packet(11_000) })).toBe(
      state
    )
  })
  it('replaces the status', () => {
    const next = { ...snapshot().status, clients: 3 }
    expect(receive(synced(), { type: 'status', status: next }).status).toBe(
      next
    )
  })
})

describe('gatewayReducer: responses', () => {
  it('tracks the connection state', () => {
    expect(
      gatewayReducer(initialGatewayState, { type: 'connection', state: 'open' })
        .connection
    ).toBe('open')
  })
  it('takes the train a write returned', () => {
    const stopped = train({ state: 'stopped', mode: 'manual' })
    expect(
      gatewayReducer(synced(), {
        type: 'trainResponse',
        train: stopped,
        receivedAt: 0,
      }).train
    ).toBe(stopped)
  })
  it('takes the lights from a lights event and a response', () => {
    const off = lights({ on: false })
    expect(synced().lights?.board?.led_count).toBe(224)
    expect(receive(synced(), { type: 'lights', lights: off }).lights).toBe(off)
    expect(
      gatewayReducer(synced(), { type: 'lightsResponse', lights: off }).lights
    ).toBe(off)
  })
  it('ignores a late acquire response once the throttle moved on', () => {
    const state = gatewayReducer(synced(), {
      type: 'throttleResponse',
      throttle: throttle({ address: 3, state: 'requesting' }),
    })
    expect(state.throttles[3].state).toBe('in_use')
  })
  it('takes a retry over a failed throttle', () => {
    const failed = receive(synced(), {
      type: 'throttle',
      throttle: throttle({ address: 3, state: 'failed', error: 'in_use' }),
    })
    const state = gatewayReducer(failed, {
      type: 'throttleResponse',
      throttle: throttle({ address: 3, state: 'requesting' }),
    })
    expect(state.throttles[3].state).toBe('requesting')
  })
})
