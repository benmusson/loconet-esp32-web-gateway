/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import offsetPoint from '../../../../../src/features/village/utils/offsetPoint'

describe('offsetPoint', () => {
  it('moves outside the loop, towards the room, for positive distances', () => {
    const point = offsetPoint(0, 10, DEFAULT_TRACK_GEOMETRY)
    expect(point.y).toBeCloseTo(180)
  })
  it('moves inside the loop for negative distances', () => {
    const point = offsetPoint(0, -10, DEFAULT_TRACK_GEOMETRY)
    expect(point.y).toBeCloseTo(160)
  })
  it('moves towards the window from the back straight', () => {
    const back = DEFAULT_TRACK_GEOMETRY.points.findIndex(
      (point) => point.y < 100 && Math.abs(point.x - 400) < 3
    )
    const point = offsetPoint(
      back / DEFAULT_TRACK_GEOMETRY.points.length,
      10,
      DEFAULT_TRACK_GEOMETRY
    )
    expect(point.y).toBeCloseTo(82)
  })
})
