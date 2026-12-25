/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { distance, lerp, pathLength } from '../../../src/utils/geometry'

describe('point', () => {
  it('measures the straight line between two points', () => {
    expect(distance({ x: 1, y: 2 }, { x: 4, y: 6 })).toBe(5)
    expect(distance({ x: 4, y: 6 }, { x: 1, y: 2 })).toBe(5)
  })

  it('finds the point a share of the way along', () => {
    expect(lerp({ x: 0, y: 10 }, { x: 20, y: 30 }, 0.25)).toEqual({
      x: 5,
      y: 15,
    })
  })

  it('adds up an open line without closing it', () => {
    const line = [
      { x: 0, y: 0 },
      { x: 3, y: 4 },
      { x: 3, y: 10 },
    ]
    expect(pathLength(line)).toBe(11)
    expect(pathLength([])).toBe(0)
  })
})
