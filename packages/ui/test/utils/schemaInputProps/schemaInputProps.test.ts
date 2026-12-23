/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import schemaInputProps from '../../../src/utils/schemaInputProps'

describe('schemaInputProps', () => {
  it('passes the lengths and asks for a text that must not be empty', () => {
    expect(schemaInputProps({ minLength: 1, maxLength: 32 })).toEqual({
      required: true,
      minLength: 1,
      maxLength: 32,
      pattern: undefined,
    })
    expect(schemaInputProps({ maxLength: 64 }).required).toBeUndefined()
  })
  it('makes a pattern browsers can read in unicode sets mode', () => {
    for (const pattern of [
      '^[a-z0-9][a-z0-9-]{0,31}$',
      '^[A-Za-z0-9.-]+$',
      '^[-A-Za-z0-9.:\\-]*$',
    ]) {
      const html = schemaInputProps({ pattern }).pattern ?? ''
      const browser = new RegExp(`^(?:${html})$`, 'v')
      expect(browser.test('pool-1.ntp')).toBe(
        new RegExp(pattern).test('pool-1.ntp')
      )
    }
  })
})
