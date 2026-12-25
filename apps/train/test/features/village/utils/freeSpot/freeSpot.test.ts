/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import freeSpot from '../../../../../src/features/village/utils/freeSpot'
import placeable from '../../../../../src/features/village/utils/placeable'

describe('freeSpot', () => {
  it('keeps a spot that is already clear', () => {
    expect(
      freeSpot('cottage', { x: 129, y: 79 }, DEFAULT_TRACK_GEOMETRY)
    ).toEqual({
      x: 129,
      y: 79,
    })
  })
  it('moves a new building off the track to the nearest clear spot', () => {
    const spot = freeSpot('cottage', { x: 400, y: 100 }, DEFAULT_TRACK_GEOMETRY)
    expect(
      placeable({ style: 'cottage', ...spot }, DEFAULT_TRACK_GEOMETRY)
    ).toBe(true)
    expect(Math.hypot(spot.x - 400, spot.y - 100)).toBeLessThan(60)
  })
})
