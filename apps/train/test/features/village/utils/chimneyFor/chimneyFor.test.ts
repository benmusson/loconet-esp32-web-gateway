/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import chimneyFor from '../../../../../src/features/village/utils/chimneyFor'

describe('chimneyFor', () => {
  it('finds the top of a cottage chimney, scaled with the building', () => {
    const chimney = chimneyFor('cottage', { x: 100, y: 50 })
    expect(chimney?.x).toBeCloseTo(100 + 5.7 * 1.12)
    expect(chimney?.y).toBeCloseTo(50 - 18 * 1.12)
  })
  it('has none for buildings without a chimney', () => {
    expect(chimneyFor('church', { x: 0, y: 0 })).toBeNull()
    expect(chimneyFor('pond', { x: 0, y: 0 })).toBeNull()
  })
})
