/* SPDX-License-Identifier: GPL-3.0-or-later */
import { throttle } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import { initialState } from '../../src/store/reducer'
import { sensorsOnCount, throttleCount } from '../../src/store/selectors'

describe('selectors', () => {
  it('counts the sensors that are on', () => {
    const state = {
      ...initialState,
      sensors: {
        3: { address: 3, source: 'aux', state: 'on', updated_ms: 1 },
        4: { address: 4, source: 'aux', state: 'off', updated_ms: 1 },
      },
    } as const
    expect(sensorsOnCount(state)).toBe(1)
  })
  it('counts the throttles', () => {
    const state = { ...initialState, throttles: { 3: throttle() } }
    expect(throttleCount(state)).toBe(1)
  })
})
