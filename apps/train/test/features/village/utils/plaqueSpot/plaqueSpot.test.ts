/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import plaqueSpot, {
  BUILDING,
} from '../../../../../src/features/village/utils/plaqueSpot'

const label = { width: 80, height: 15 }

describe('plaqueSpot', () => {
  it('sets the plate just clear of the rails and the building beyond it', () => {
    const { label: plate, building } = plaqueSpot(
      { x: 100, y: 100 },
      { x: 0, y: 1 },
      label,
      0
    )
    expect(plate.y - plate.halfHeight).toBe(111)
    expect(building.y - BUILDING.halfHeight).toBeCloseTo(
      plate.y + plate.halfHeight + 3
    )
  })
  it('clears the rails by the plate’s width beside an upright stretch', () => {
    const { label: plate } = plaqueSpot(
      { x: 100, y: 100 },
      { x: 1, y: 0 },
      label,
      5
    )
    expect(plate.x - plate.halfWidth).toBe(116)
  })
})
