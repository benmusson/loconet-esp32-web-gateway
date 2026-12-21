/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import inAddressRange, {
  SWITCH_ADDRESSES,
} from '../../../src/utils/addressRange'

describe('inAddressRange', () => {
  it('takes whole numbers from the lowest to the highest address', () => {
    expect(inAddressRange(1, SWITCH_ADDRESSES)).toBe(true)
    expect(inAddressRange(2048, SWITCH_ADDRESSES)).toBe(true)
  })
  it('rejects fractions and numbers outside the range', () => {
    expect(inAddressRange(0, SWITCH_ADDRESSES)).toBe(false)
    expect(inAddressRange(2049, SWITCH_ADDRESSES)).toBe(false)
    expect(inAddressRange(1.5, SWITCH_ADDRESSES)).toBe(false)
  })
})
