/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import smoothLoop from '../../../../../src/features/village/utils/smoothLoop'

const square = [
  { x: 0, y: 0 },
  { x: 100, y: 0 },
  { x: 100, y: 100 },
  { x: 0, y: 100 },
]

describe('smoothLoop', () => {
  it('starts at the first waypoint and spaces its points evenly', () => {
    const { points, length } = smoothLoop(square, 100)
    expect(points[0]).toEqual({ x: 0, y: 0 })
    const steps = points.map((point, index) => {
      const next = points[(index + 1) % points.length]
      return Math.hypot(next.x - point.x, next.y - point.y)
    })
    for (const step of steps) expect(step).toBeCloseTo(length / 100, 0)
  })
  it('passes through every waypoint and says how far round each one is', () => {
    const { points, marks } = smoothLoop(square, 400)
    expect(marks[0]).toBe(0)
    expect(marks[2]).toBeCloseTo(0.5)
    const near = points[Math.round(marks[1] * 400)]
    expect(near.x).toBeCloseTo(100, 0)
    expect(near.y).toBeCloseTo(0, 0)
  })
  it('keeps a straight run of waypoints straight', () => {
    const line = [
      { x: 0, y: 0 },
      { x: 50, y: 0 },
      { x: 100, y: 0 },
      { x: 150, y: 0 },
      { x: 150, y: 50 },
      { x: 0, y: 50 },
    ]
    const { points } = smoothLoop(line, 300)
    const between = points.filter(
      (point) => point.x > 50 && point.x < 100 && point.y < 25
    )
    expect(between.length).toBeGreaterThan(10)
    for (const point of between) expect(point.y).toBeCloseTo(0, 9)
  })
})
