/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import trackPoint, {
  LANDSCAPE,
  PORTRAIT,
  trackLength,
} from '../../../../../src/features/village/utils/trackPoint'

const { centerX, centerY, straight, radius } = LANDSCAPE
const perimeter = 2 * straight + 2 * Math.PI * radius

describe('trackPoint', () => {
  it('starts at the left end of the top straight heading right', () => {
    expect(trackPoint(0, LANDSCAPE)).toEqual({
      x: centerX - straight / 2,
      y: centerY - radius,
      angle: 0,
    })
  })
  it('reaches the right end of the loop half way round the first bend', () => {
    const point = trackPoint(
      (straight + (Math.PI * radius) / 2) / perimeter,
      LANDSCAPE
    )
    expect(point.x).toBeCloseTo(centerX + straight / 2 + radius)
    expect(point.y).toBeCloseTo(centerY)
    expect(point.angle).toBeCloseTo(90)
  })
  it('runs back along the bottom straight', () => {
    const point = trackPoint(
      (straight * 1.5 + Math.PI * radius) / perimeter,
      LANDSCAPE
    )
    expect(point.x).toBeCloseTo(centerX)
    expect(point).toMatchObject({ y: centerY + radius, angle: 180 })
  })
  it('wraps fractions outside 0..1', () => {
    expect(trackPoint(1.25, LANDSCAPE)).toEqual(trackPoint(0.25, LANDSCAPE))
    expect(trackPoint(-0.75, LANDSCAPE)).toEqual(trackPoint(0.25, LANDSCAPE))
  })
})

describe('trackPoint on a tall track', () => {
  it('starts at the top of the right straight heading down', () => {
    const point = trackPoint(0, PORTRAIT)
    expect(point.x).toBeCloseTo(PORTRAIT.centerX + PORTRAIT.radius)
    expect(point.y).toBeCloseTo(PORTRAIT.centerY - PORTRAIT.straight / 2)
    expect(point.angle).toBeCloseTo(90)
  })
  it('stays inside its drawing', () => {
    for (let step = 0; step < 40; step++) {
      const point = trackPoint(step / 40, PORTRAIT)
      expect(point.x).toBeGreaterThan(0)
      expect(point.x).toBeLessThan(PORTRAIT.width)
      expect(point.y).toBeGreaterThan(0)
      expect(point.y).toBeLessThan(PORTRAIT.height)
    }
  })
  it('has the same length as the wide track with the same parts', () => {
    expect(trackLength(PORTRAIT)).toBeCloseTo(
      2 * PORTRAIT.straight + 2 * Math.PI * PORTRAIT.radius
    )
  })
})
