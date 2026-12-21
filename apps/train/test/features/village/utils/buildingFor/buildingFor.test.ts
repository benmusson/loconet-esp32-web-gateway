/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buildingFor from '../../../../../src/features/village/utils/buildingFor'

describe('buildingFor', () => {
  it('picks buildings from words in the name', () => {
    expect(buildingFor("St Mary's Church", 1)).toBe('church')
    expect(buildingFor('Bakery', 1)).toBe('bakery')
    expect(buildingFor('Toy Shop', 1)).toBe('toyshop')
    expect(buildingFor('Butcher', 1)).toBe('shop')
    expect(buildingFor('The Red Lion Inn', 1)).toBe('inn')
    expect(buildingFor('Bridge', 1)).toBe('bridge')
    expect(buildingFor('Skating Pond', 1)).toBe('pond')
    expect(buildingFor('Tree Farm', 1)).toBe('grove')
    expect(buildingFor('Clock Tower', 1)).toBe('tower')
    expect(buildingFor('Old Mill', 1)).toBe('mill')
    expect(buildingFor('Station', 1)).toBe('station')
  })
  it('gives every station its station house', () => {
    expect(buildingFor('Westgate', 2, true)).toBe('station')
    expect(buildingFor('Church Halt', 2, true)).toBe('station')
    expect(buildingFor('Westgate', 2)).toBe('shop')
  })
  it('gives neighbours with plain names different buildings', () => {
    const kinds = [1, 2, 3, 4].map((number) =>
      buildingFor(`Zone ${number}`, number)
    )
    expect(kinds).toEqual(['cottage', 'shop', 'townhouse', 'cottage'])
    kinds.slice(1).forEach((kind, index) => {
      expect(kind).not.toBe(kinds[index])
    })
  })
})
