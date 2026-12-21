/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import flagKeys from '../../../src/utils/flagKeys'

describe('flagKeys', () => {
  it('reads the range of a plain number pattern', () => {
    expect(flagKeys('^([0-9]|1[0-9]|2[0-8])$')).toEqual({
      minimum: 0,
      maximum: 28,
    })
  })
  it('refuses padded, sparse or large keys', () => {
    expect(flagKeys('^[0-9]+$')).toBeUndefined()
    expect(flagKeys('^(1|3)$')).toBeUndefined()
    expect(flagKeys('^(3[0-9])$')).toBeUndefined()
  })
})
