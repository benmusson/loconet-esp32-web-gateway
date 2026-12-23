/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import {
  closedLengths,
  distance,
  resampleClosed,
} from '../../../src/utils/geometry'

const square = [
  { x: 0, y: 0 },
  { x: 100, y: 0 },
  { x: 100, y: 100 },
  { x: 0, y: 100 },
]

describe('closed', () => {
  it('measures how far round each point lies', () => {
    expect(closedLengths(square)).toEqual([0, 100, 200, 300, 400])
  })

  it('spaces points evenly round the loop from its first point', () => {
    const points = resampleClosed(square, 8)
    expect(points[0]).toEqual({ x: 0, y: 0 })
    expect(points[1]).toEqual({ x: 50, y: 0 })
    expect(points[3]).toEqual({ x: 100, y: 50 })
    points.forEach((point, index) => {
      expect(distance(point, points[(index + 1) % 8])).toBeCloseTo(50, 9)
    })
  })

  it('steps over points that sit on top of each other', () => {
    const doubled = [square[0], square[1], square[1], square[2], square[3]]
    expect(resampleClosed(doubled, 4)).toEqual(resampleClosed(square, 4))
  })
})
