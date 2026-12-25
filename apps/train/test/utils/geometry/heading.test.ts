/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import {
  headingBetween,
  headingDelta,
  headingVector,
  normalizeHeading,
  oppositeHeading,
  pointAlong,
} from '../../../src/utils/geometry'

describe('heading', () => {
  it('keeps headings from 0 up to 360', () => {
    expect(normalizeHeading(370)).toBe(10)
    expect(normalizeHeading(-90)).toBe(270)
    expect(normalizeHeading(360)).toBe(0)
    expect(Object.is(normalizeHeading(-0), 0)).toBe(true)
    expect(normalizeHeading(12.5)).toBe(12.5)
  })

  it('turns the short way round, clockwise positive', () => {
    expect(headingDelta(350, 10)).toBe(20)
    expect(headingDelta(10, 350)).toBe(-20)
    expect(headingDelta(0, 180)).toBe(-180)
  })

  it('faces the other way', () => {
    expect(oppositeHeading(90)).toBe(270)
    expect(oppositeHeading(270)).toBe(90)
  })

  it('points along a heading', () => {
    const down = headingVector(90)
    expect(down.x).toBeCloseTo(0)
    expect(down.y).toBeCloseTo(1)
    const along = pointAlong({ x: 10, y: 10 }, 180, 5)
    expect(along.x).toBeCloseTo(5)
    expect(along.y).toBeCloseTo(10)
  })

  it('reads the heading from one point to another', () => {
    expect(headingBetween({ x: 0, y: 0 }, { x: 0, y: 5 })).toBe(90)
    expect(headingBetween({ x: 0, y: 0 }, { x: 0, y: -5 })).toBe(270)
  })
})
