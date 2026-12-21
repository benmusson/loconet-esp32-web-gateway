/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import fieldEntries from '../../../src/utils/fieldEntries'

describe('fieldEntries', () => {
  it('pairs names with their values as text', () => {
    expect(fieldEntries({ address: 12, on: true, list: [1, 2] })).toEqual([
      ['address', '12'],
      ['on', 'true'],
      ['list', '[1,2]'],
    ])
  })
})
