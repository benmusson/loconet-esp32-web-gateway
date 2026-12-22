/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import housesInReach from '../../../../../src/features/village/utils/housesInReach'

const house = (building: number, x: number) => ({
  building,
  box: { x, y: 50, halfWidth: 5, halfHeight: 6 },
})

describe('housesInReach', () => {
  it('counts a touch within reach of a house’s shape, nearest first', () => {
    const near = housesInReach(
      { x: 30, y: 50 },
      [house(1, 10), house(2, 40), house(3, 90)],
      22
    )
    expect(near.map(({ building }) => building)).toEqual([2, 1])
    expect(near[0].distance).toBe(5)
  })
  it('counts a touch inside a shape as no distance at all', () => {
    expect(housesInReach({ x: 41, y: 48 }, [house(2, 40)], 0)[0].distance).toBe(
      0
    )
  })
  it('finds nothing out of reach', () => {
    expect(housesInReach({ x: 200, y: 50 }, [house(1, 10)], 22)).toEqual([])
  })
})
