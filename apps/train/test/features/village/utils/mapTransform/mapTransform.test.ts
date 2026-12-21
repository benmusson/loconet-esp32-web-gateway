/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import mapTransform from '../../../../../src/features/village/utils/mapTransform'

describe('mapTransform', () => {
  it('moves to the point to a tenth of a unit', () => {
    expect(mapTransform({ x: 12.345, y: 6 })).toBe('translate(12.3 6.0)')
  })
  it('turns by the angle when given', () => {
    expect(mapTransform({ x: 1, y: 2 }, 33.33)).toBe(
      'translate(1.0 2.0) rotate(33.3)'
    )
  })
})
