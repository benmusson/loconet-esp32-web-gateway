/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import offsetPoint from '../../../../../src/features/village/utils/offsetPoint'
import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'

describe('offsetPoint', () => {
  it('moves outside the loop, towards the room, for positive distances', () => {
    const point = offsetPoint(0, 10, VILLAGE_TRACK)
    expect(point.y).toBeCloseTo(180)
  })
  it('moves inside the loop for negative distances', () => {
    const point = offsetPoint(0, -10, VILLAGE_TRACK)
    expect(point.y).toBeCloseTo(160)
  })
  it('moves towards the window from the back straight', () => {
    const back = VILLAGE_TRACK.points.findIndex(
      (point) => point.y < 100 && Math.abs(point.x - 400) < 3
    )
    const point = offsetPoint(
      back / VILLAGE_TRACK.points.length,
      10,
      VILLAGE_TRACK
    )
    expect(point.y).toBeCloseTo(82)
  })
})
