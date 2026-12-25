/* SPDX-License-Identifier: GPL-3.0-or-later */
import { snapshot, train } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import { dispatch, liveState } from '../../src/store/live'

describe('live', () => {
  it('writes the snapshot, then events and responses, into the query cache', () => {
    dispatch({ type: 'message', message: snapshot(), receivedAt: 0 })
    expect(liveState().train?.state).toBe('stopped')
    dispatch({
      type: 'message',
      message: { type: 'train', train: train({ state: 'running', zone: 2 }) },
      receivedAt: 0,
    })
    expect(liveState().train?.zone).toBe(2)
    dispatch({
      type: 'trainResponse',
      train: train({ state: 'stalled', message: 'no movement' }),
      receivedAt: 0,
    })
    expect(liveState().train?.state).toBe('stalled')
  })
  it('tracks sensors for the test lap', () => {
    dispatch({
      type: 'message',
      message: {
        type: 'sensor',
        sensor: { address: 4, source: 'aux', state: 'on', updated_ms: 12_000 },
      },
      receivedAt: 0,
    })
    expect(liveState().sensors[4].updated_ms).toBe(12_000)
  })
})
