/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import placementPenalty from '../../../../../src/features/village/utils/placementPenalty'
import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'

const box = (x: number, y: number) => ({ x, y, halfWidth: 10, halfHeight: 8 })

describe('placementPenalty', () => {
  it('is nothing for scenery on open snow', () => {
    const placement = {
      label: box(400, 200),
      building: box(400, 230),
      rest: [],
    }
    expect(placementPenalty(placement, VILLAGE_TRACK, [])).toBe(0)
  })
  it('weighs landing on placed scenery above a name on the rails', () => {
    const crowded = placementPenalty(
      { label: box(400, 200), building: box(400, 230), rest: [] },
      VILLAGE_TRACK,
      [box(400, 200)]
    )
    const onRails = placementPenalty(
      { label: box(400, 170), building: box(400, 230), rest: [] },
      VILLAGE_TRACK,
      []
    )
    expect(crowded).toBeGreaterThan(onRails)
    expect(onRails).toBeGreaterThan(0)
  })
  it('counts a building in the sky', () => {
    const placement = { label: box(400, 200), building: box(400, 30), rest: [] }
    expect(placementPenalty(placement, VILLAGE_TRACK, [])).toBe(1)
  })
})
