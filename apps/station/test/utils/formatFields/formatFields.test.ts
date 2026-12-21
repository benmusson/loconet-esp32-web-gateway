/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatFields from '../../../src/utils/formatFields'

describe('formatFields', () => {
  it('joins fields as name=value pairs', () => {
    expect(formatFields({ address: 12, direction: 'thrown' })).toBe(
      'address=12 direction=thrown'
    )
  })
  it('writes nested values as JSON', () => {
    expect(formatFields({ functions: [true, false] })).toBe(
      'functions=[true,false]'
    )
  })
  it('gives an empty string for no fields', () => {
    expect(formatFields({})).toBe('')
  })
})
