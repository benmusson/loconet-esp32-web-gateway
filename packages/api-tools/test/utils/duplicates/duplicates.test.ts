/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import duplicates from '../../../src/utils/duplicates'

describe('duplicates', () => {
  it('lists each value after its first occurrence', () => {
    expect(duplicates(['a', 'b', 'a', 'a'])).toEqual(['a', 'a'])
  })
})
