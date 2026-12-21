/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import plaqueWidth from '../../../../../src/features/village/utils/plaqueWidth'

describe('plaqueWidth', () => {
  it('fits short names as they are', () => {
    expect(plaqueWidth('Bakery')).toEqual({ text: 'Bakery', width: 57 })
  })
  it('shortens long names', () => {
    expect(plaqueWidth('St Bartholomew Church').text).toBe('St Bartholome…')
  })
})

describe('plaqueWidth for stations', () => {
  it('draws a wider plate for larger lettering', () => {
    expect(plaqueWidth('Bakery', 1.2).width).toBe(69)
  })
})
