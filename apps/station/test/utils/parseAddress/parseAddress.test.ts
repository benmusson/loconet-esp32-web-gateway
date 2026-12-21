/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import {
  LOCO_ADDRESSES,
  SWITCH_ADDRESSES,
} from '../../../src/utils/addressRange'
import parseAddress from '../../../src/utils/parseAddress'

describe('parseAddress', () => {
  it('reads whole numbers in range', () => {
    expect(parseAddress('3', LOCO_ADDRESSES)).toBe(3)
    expect(parseAddress(' 0 ', LOCO_ADDRESSES)).toBe(0)
  })
  it('rejects empty, fractional, negative and out-of-range text', () => {
    expect(parseAddress('', LOCO_ADDRESSES)).toBeNull()
    expect(parseAddress('2.5', LOCO_ADDRESSES)).toBeNull()
    expect(parseAddress('-1', LOCO_ADDRESSES)).toBeNull()
    expect(parseAddress('0', SWITCH_ADDRESSES)).toBeNull()
    expect(parseAddress('10000', LOCO_ADDRESSES)).toBeNull()
  })
})
