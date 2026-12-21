/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import sortedBy from '../../../src/utils/sortedBy'

describe('sortedBy', () => {
  it('returns the values sorted by the key', () => {
    const items = { 9: { address: 9 }, 2: { address: 2 }, 5: { address: 5 } }
    expect(sortedBy(items, (item) => item.address)).toEqual([
      { address: 2 },
      { address: 5 },
      { address: 9 },
    ])
  })
})
