/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import {
  DRAWN_HOUSES,
  isHouse,
} from '../../../../../src/features/village/utils/drawnHouses'

describe('drawnHouses', () => {
  it('gives every house a key of its stretch and place', () => {
    const keys = DRAWN_HOUSES.map(({ key }) => key)
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys).toContain('back-3')
    expect(keys.every((key) => /^[a-z-]+-\d+$/.test(key))).toBe(true)
  })
  it('counts the back row from the left', () => {
    const back = DRAWN_HOUSES.filter(({ key }) => key.startsWith('back-'))
    expect(back[0].label).toBe('Back row 1, shop')
    expect(back[2].sprite[0]).toBe('terrace')
  })
  it('leaves out trees, lamps and carriages', () => {
    expect(DRAWN_HOUSES.every(({ sprite }) => isHouse(sprite[0]))).toBe(true)
    expect(isHouse('tree')).toBe(false)
  })
})
