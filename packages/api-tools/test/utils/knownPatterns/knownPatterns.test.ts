/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import patternSymbol from '../../../src/utils/knownPatterns'

describe('knownPatterns', () => {
  it('finds the codec check for a known pattern', () => {
    expect(patternSymbol('^([01][0-9]|2[0-3]):[0-5][0-9]$', 'time')).toBe(
      'api_codec_clock_time'
    )
  })
  it('fails loudly for any other', () => {
    expect(() => patternSymbol('^x$', 'Thing.code')).toThrow('Thing.code')
  })
})
