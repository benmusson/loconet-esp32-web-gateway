/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { cString, docComment } from '../../../src/utils/cText'

describe('cText', () => {
  it('escapes C string literals', () => {
    expect(cString('a "b"\\')).toBe('"a \\"b\\"\\\\"')
  })
  it('keeps a short comment on one line', () => {
    expect(docComment('Short.', '    ')).toEqual(['    /** @brief Short. */'])
  })
  it('wraps a long comment within 120 columns', () => {
    const lines = docComment('word '.repeat(40))
    expect(lines[0]).toBe('/**')
    expect(lines.every((line) => line.length <= 120)).toBe(true)
  })
})
