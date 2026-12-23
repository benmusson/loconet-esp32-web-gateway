/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import resampleLoop, {
  lengthsRound,
} from '../../../../../src/features/track/utils/resampleLoop'

const square = [
  { x: 0, y: 0 },
  { x: 100, y: 0 },
  { x: 100, y: 100 },
  { x: 0, y: 100 },
]

const steps = (points: readonly { x: number; y: number }[]) =>
  points.map((point, index) => {
    const next = points[(index + 1) % points.length]
    return Math.hypot(next.x - point.x, next.y - point.y)
  })

describe('resampleLoop', () => {
  it('starts at the first point and spaces its points evenly round the loop', () => {
    const points = resampleLoop(square, 100)
    expect(points[0]).toEqual({ x: 0, y: 0 })
    expect(points).toHaveLength(100)
    for (const step of steps(points)) expect(step).toBeCloseTo(4, 6)
  })

  it('keeps a straight run straight', () => {
    const points = resampleLoop(square, 400)
    const along = points.filter((point) => point.x > 10 && point.x < 90)
    for (const point of along.filter(({ y }) => y < 50)) {
      expect(point.y).toBeCloseTo(0, 9)
    }
  })

  it('rounds the corners when it smooths', () => {
    const corner = resampleLoop(square, 400, 5)[100]
    expect(corner.x).toBeLessThan(100)
    expect(corner.y).toBeGreaterThan(0)
  })

  it('measures how far round each point lies', () => {
    expect(lengthsRound(square)).toEqual([0, 100, 200, 300, 400])
  })
})
