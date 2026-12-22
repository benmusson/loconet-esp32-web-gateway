/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import isHouse from '../../../../../src/features/village/utils/isHouse'

describe('isHouse', () => {
  it('counts shops, timbered houses and terraces as houses', () => {
    expect(
      ['shop', 'timbered', 'terrace'].every((kind) => isHouse(kind as never))
    ).toBe(true)
  })
  it('leaves out trees, lamps and carriages', () => {
    expect(isHouse('tree') || isHouse('lamp') || isHouse('carriage')).toBe(
      false
    )
  })
})
