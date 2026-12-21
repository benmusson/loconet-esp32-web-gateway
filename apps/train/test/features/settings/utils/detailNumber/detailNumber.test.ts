/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import detailNumber from '../../../../../src/features/settings/utils/detailNumber'

describe('detailNumber', () => {
  it('reads a number from 1 to the count', () => {
    expect(detailNumber('1', 3)).toBe(1)
    expect(detailNumber('3', 3)).toBe(3)
  })
  it('refuses anything else', () => {
    expect(detailNumber('0', 3)).toBeNull()
    expect(detailNumber('4', 3)).toBeNull()
    expect(detailNumber('2.5', 3)).toBeNull()
    expect(detailNumber('two', 3)).toBeNull()
    expect(detailNumber(undefined, 3)).toBeNull()
  })
})
