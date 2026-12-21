/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import stallText from '../../../../../src/features/train/utils/stallText'

describe('stallText', () => {
  it('names both zones and the time', () => {
    expect(stallText('Bridge', 'Toy Shop', 42_000)).toBe(
      'Stalled between Bridge and Toy Shop for 42 s'
    )
  })
  it('says what it knows', () => {
    expect(stallText('Bridge', null, null)).toBe('Stalled after Bridge')
    expect(stallText(null, null, null)).toBe('Stalled')
  })
})
