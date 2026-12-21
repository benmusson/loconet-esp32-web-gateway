/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  snapshot,
  train,
  trainConfig,
} from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it, vi } from 'vitest'

import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'
import watchTrainPath from '../../../../../src/features/village/utils/watchTrainPath'
import { trainStore } from '../../../../../src/store/trainStore'

describe('watchTrainPath', () => {
  it('plans at once and again only when news of the train arrives', () => {
    trainStore.dispatch({ type: 'message', message: snapshot(), receivedAt: 0 })
    const onPath = vi.fn()
    const stop = watchTrainPath({
      config: trainConfig(),
      geometry: VILLAGE_TRACK,
      reduced: true,
      onPath,
    })
    expect(onPath).toHaveBeenCalledTimes(1)
    trainStore.dispatch({
      type: 'message',
      message: { type: 'train', train: train({ state: 'running', zone: 3 }) },
      receivedAt: 0,
    })
    expect(onPath).toHaveBeenCalledTimes(2)
    const [path] = onPath.mock.calls[1]
    expect(path[0].fraction).toBeGreaterThan(0)
    stop()
    trainStore.dispatch({
      type: 'message',
      message: { type: 'train', train: train({ state: 'running', zone: 4 }) },
      receivedAt: 0,
    })
    expect(onPath).toHaveBeenCalledTimes(2)
  })
  it('gives no path while the train has not been found', () => {
    trainStore.dispatch({
      type: 'message',
      message: { type: 'train', train: train({ zone: null }) },
      receivedAt: 0,
    })
    const onPath = vi.fn()
    const stop = watchTrainPath({
      config: trainConfig(),
      geometry: VILLAGE_TRACK,
      reduced: false,
      onPath,
    })
    expect(onPath.mock.calls[0][0]).toBeNull()
    stop()
  })
})
