/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import freeSpot from '../../../../../src/features/village/utils/freeSpot'
import placeable from '../../../../../src/features/village/utils/placeable'
import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'

describe('freeSpot', () => {
  it('keeps a spot that is already clear', () => {
    expect(freeSpot('cottage', { x: 129, y: 79 }, VILLAGE_TRACK)).toEqual({
      x: 129,
      y: 79,
    })
  })
  it('moves a new building off the track to the nearest clear spot', () => {
    const spot = freeSpot('cottage', { x: 400, y: 100 }, VILLAGE_TRACK)
    expect(placeable({ style: 'cottage', ...spot }, VILLAGE_TRACK)).toBe(true)
    expect(Math.hypot(spot.x - 400, spot.y - 100)).toBeLessThan(60)
  })
})
