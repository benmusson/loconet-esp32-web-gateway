/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import {
  MOUNTAINS,
  POND,
  SPRITES,
} from '../../../../../src/features/village/utils/sceneryPlan'
import { PLAN_WIDTH } from '../../../../../src/features/village/utils/villagePlan'

describe('sceneryPlan', () => {
  it('has rocks at both ends of the layout', () => {
    const ends = MOUNTAINS.map(({ x }) => x).sort((a, b) => a - b)
    expect(ends[0]).toBeLessThan(PLAN_WIDTH * 0.1)
    expect(ends[ends.length - 1]).toBeGreaterThan(PLAN_WIDTH * 0.9)
  })
  it('has the skating pond at the front left', () => {
    expect(POND.x).toBeLessThan(PLAN_WIDTH * 0.2)
    expect(POND.y).toBeGreaterThan(250)
  })
  it('lines the back with shops and houses under the window', () => {
    const back = SPRITES.filter(([kind, , y]) => kind !== 'tree' && y < 85)
    expect(back.length).toBeGreaterThan(15)
  })
  it('places each piece only once', () => {
    const keys = SPRITES.map(([kind, x, y]) => `${kind}-${x}-${y}`)
    expect(new Set(keys).size).toBe(keys.length)
  })
})
