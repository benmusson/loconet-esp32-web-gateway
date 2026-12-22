/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  snapshot,
  train,
  trainConfig,
} from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import watchTrainPath from '../../../../../src/features/village/utils/watchTrainPath'
import { dispatch } from '../../../../../src/store/live'

describe('watchTrainPath', () => {
  it('plans at once and again only when news of the train arrives', () => {
    dispatch({ type: 'message', message: snapshot(), receivedAt: 0 })
    const onPath = vi.fn()
    const stop = watchTrainPath({
      config: trainConfig(),
      geometry: DEFAULT_TRACK_GEOMETRY,
      reduced: true,
      onPath,
    })
    expect(onPath).toHaveBeenCalledTimes(1)
    dispatch({
      type: 'message',
      message: { type: 'train', train: train({ state: 'running', zone: 3 }) },
      receivedAt: 0,
    })
    expect(onPath).toHaveBeenCalledTimes(2)
    const [path] = onPath.mock.calls[1]
    expect(path[0].fraction).toBeGreaterThan(0)
    stop()
    dispatch({
      type: 'message',
      message: { type: 'train', train: train({ state: 'running', zone: 4 }) },
      receivedAt: 0,
    })
    expect(onPath).toHaveBeenCalledTimes(2)
  })
  it('gives no path while the train has not been found', () => {
    dispatch({
      type: 'message',
      message: { type: 'train', train: train({ zone: null }) },
      receivedAt: 0,
    })
    const onPath = vi.fn()
    const stop = watchTrainPath({
      config: trainConfig(),
      geometry: DEFAULT_TRACK_GEOMETRY,
      reduced: false,
      onPath,
    })
    expect(onPath.mock.calls[0][0]).toBeNull()
    stop()
  })
})
