/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import startAtLowest from '../../../../../src/features/setup/utils/startAtLowest'

describe('startAtLowest', () => {
  it('starts at the lowest spot and keeps the travel order', () => {
    expect(startAtLowest([4, 5, 6, 7, 8, 1, 2, 3])).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8,
    ])
    expect(startAtLowest([12, 40, 7, 9])).toEqual([7, 9, 12, 40])
  })
  it('leaves an empty list empty', () => {
    expect(startAtLowest([])).toEqual([])
  })
})
