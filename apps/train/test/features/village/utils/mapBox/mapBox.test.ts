/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import {
  boxDistance,
  holds,
  overlaps,
  reach,
} from '../../../../../src/features/village/utils/mapBox'

const box = { x: 0, y: 0, halfWidth: 10, halfHeight: 4 }

describe('mapBox', () => {
  it('reaches its half width across and its half height up and down', () => {
    expect(reach(box, { x: 1, y: 0 })).toBe(10)
    expect(reach(box, { x: 0, y: -1 })).toBe(4)
    expect(reach(box, { x: Math.SQRT1_2, y: Math.SQRT1_2 })).toBeCloseTo(
      14 * Math.SQRT1_2
    )
  })
  it('overlaps boxes that share some ground, not ones that only touch', () => {
    expect(overlaps(box, { ...box, x: 19 })).toBe(true)
    expect(overlaps(box, { ...box, x: 20 })).toBe(false)
    expect(overlaps(box, { ...box, y: 9 })).toBe(false)
  })
  it('holds points inside it, or within a margin', () => {
    expect(holds(box, { x: 9, y: 3 })).toBe(true)
    expect(holds(box, { x: 12, y: 0 })).toBe(false)
    expect(holds(box, { x: 12, y: 0 }, 3)).toBe(true)
  })
  it('measures from its edge, and nothing inside it', () => {
    expect(boxDistance(box, { x: 5, y: 2 })).toBe(0)
    expect(boxDistance(box, { x: 13, y: 0 })).toBe(3)
    expect(boxDistance(box, { x: 13, y: 8 })).toBe(5)
  })
})
