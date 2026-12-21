/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import maxJsonLength from '../../../src/utils/maxJsonLength'
import { point } from '../../structs'

describe('maxJsonLength', () => {
  it('counts the longest compact object', () => {
    const longest = '{"x":9,"color":"dark_green",}'
    expect(maxJsonLength(point)).toBe(longest.length)
  })
})
