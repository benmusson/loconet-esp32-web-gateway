/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buildingBox, {
  buildingScale,
} from '../../../../../src/features/village/utils/buildingBox'

describe('buildingBox', () => {
  it('stands a building on its base at full size on the back row', () => {
    expect(buildingBox({ style: 'shop', x: 100, y: 79 })).toEqual({
      x: 100,
      y: 60,
      halfWidth: 11,
      halfHeight: 19,
    })
  })
  it('draws buildings towards the room a little smaller', () => {
    expect(buildingScale(79)).toBe(1)
    expect(buildingScale(213)).toBeCloseTo(0.85)
    expect(buildingScale(320)).toBeCloseTo(0.85)
    expect(buildingScale(146)).toBeCloseTo(0.925)
  })
})
