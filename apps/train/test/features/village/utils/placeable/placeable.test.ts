/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import placeable from '../../../../../src/features/village/utils/placeable'
import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'

describe('placeable', () => {
  it('lets a building stand on the snow beside the track', () => {
    expect(placeable({ style: 'shop', x: 129, y: 79 }, VILLAGE_TRACK)).toBe(
      true
    )
  })
  it('keeps buildings off the rails and out of the sky', () => {
    expect(placeable({ style: 'shop', x: 400, y: 100 }, VILLAGE_TRACK)).toBe(
      false
    )
    expect(placeable({ style: 'shop', x: 400, y: 30 }, VILLAGE_TRACK)).toBe(
      false
    )
  })
})
