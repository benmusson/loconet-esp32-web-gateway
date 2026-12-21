/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import offsetPoint from '../../../../../src/features/village/utils/offsetPoint'
import { LANDSCAPE } from '../../../../../src/features/village/utils/trackPoint'

describe('offsetPoint', () => {
  it('moves outside the loop for positive distances', () => {
    const point = offsetPoint(0, 10, LANDSCAPE)
    expect(point.y).toBeCloseTo(LANDSCAPE.centerY - LANDSCAPE.radius - 10)
  })
  it('moves inside the loop for negative distances', () => {
    const point = offsetPoint(0, -10, LANDSCAPE)
    expect(point.y).toBeCloseTo(LANDSCAPE.centerY - LANDSCAPE.radius + 10)
  })
})
