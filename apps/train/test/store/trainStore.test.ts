/* SPDX-License-Identifier: GPL-3.0-or-later */
import { snapshot, train } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import { trainStore } from '../../src/store/trainStore'

describe('trainStore', () => {
  it('builds the train from the snapshot, then events and responses', () => {
    trainStore.dispatch({ type: 'message', message: snapshot(), receivedAt: 0 })
    expect(trainStore.getState().train?.state).toBe('stopped')
    trainStore.dispatch({
      type: 'message',
      message: { type: 'train', train: train({ state: 'running', zone: 2 }) },
      receivedAt: 0,
    })
    expect(trainStore.getState().train?.zone).toBe(2)
    trainStore.dispatch({
      type: 'trainResponse',
      train: train({ state: 'stalled', message: 'no movement' }),
    })
    expect(trainStore.getState().train?.state).toBe('stalled')
  })
  it('tracks sensors for the test lap', () => {
    trainStore.dispatch({
      type: 'message',
      message: {
        type: 'sensor',
        sensor: { address: 4, source: 'aux', state: 'on', updated_ms: 12_000 },
      },
      receivedAt: 0,
    })
    expect(trainStore.getState().sensors[4].updated_ms).toBe(12_000)
  })
})
