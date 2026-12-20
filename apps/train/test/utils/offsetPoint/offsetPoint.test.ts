import { describe, expect, it } from 'vitest'
import offsetPoint from '../../../src/utils/offsetPoint'
import { TRACK } from '../../../src/utils/trackPoint'

describe('offsetPoint', () => {
  it('moves outside the loop for positive distances', () => {
    const point = offsetPoint(0, 10)
    expect(point.y).toBeCloseTo(TRACK.centerY - TRACK.radius - 10)
  })
  it('moves inside the loop for negative distances', () => {
    const point = offsetPoint(0, -10)
    expect(point.y).toBeCloseTo(TRACK.centerY - TRACK.radius + 10)
  })
})
