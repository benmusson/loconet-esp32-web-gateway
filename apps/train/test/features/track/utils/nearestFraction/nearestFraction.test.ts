/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import nearestFraction from '../../../../../src/features/track/utils/nearestFraction'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'

describe('nearestFraction', () => {
  it('finds the start of the loop at the first station', () => {
    const near = nearestFraction(DEFAULT_TRACK_GEOMETRY, { x: 378, y: 175 })
    expect(near.fraction).toBeCloseTo(0, 2)
    expect(near.distance).toBeCloseTo(5, 0)
  })
})
