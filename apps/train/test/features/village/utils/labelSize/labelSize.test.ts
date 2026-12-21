/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import labelSize from '../../../../../src/features/village/utils/labelSize'
import plaqueWidth from '../../../../../src/features/village/utils/plaqueWidth'

describe('labelSize', () => {
  it('sizes a nameplate from its text', () => {
    expect(labelSize('Bakery', false, 1)).toEqual({
      text: 'Bakery',
      width: plaqueWidth('Bakery').width,
      height: 15,
      scale: 1,
    })
  })
  it('gives a station a larger board on posts', () => {
    const sign = labelSize('Westgate', true, 1)
    expect(sign.width).toBeGreaterThan(labelSize('Westgate', false, 1).width)
    expect(sign.height).toBe(30)
  })
  it('grows with the map’s lettering', () => {
    expect(labelSize('Bakery', false, 1.5)).toMatchObject({
      width: plaqueWidth('Bakery').width * 1.5,
      height: 22.5,
      scale: 1.5,
    })
  })
})
