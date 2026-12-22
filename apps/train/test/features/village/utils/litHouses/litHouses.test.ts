/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buildingBox from '../../../../../src/features/village/utils/buildingBox'
import litHouses from '../../../../../src/features/village/utils/litHouses'
import { building, litBuilding } from '../../building'

const buildings = [litBuilding(1, 0), litBuilding(4, 7), building(5)]

const houses = [
  { building: 1, name: 'Bakery', on: true },
  { building: 4, name: 'Shop', on: false },
  { building: 9, name: 'Gone', on: true },
]

describe('litHouses', () => {
  it('lights buildings on the map while they and the village are on', () => {
    const lit = litHouses({ enabled: true, on: true, houses }, buildings)
    expect([...lit.byBuilding]).toEqual([
      [1, true],
      [4, false],
    ])
    expect(lit.houses).toEqual([
      {
        building: 1,
        name: 'Bakery',
        lit: true,
        box: buildingBox(buildings[0]),
      },
      { building: 4, name: 'Shop', lit: false, box: buildingBox(buildings[1]) },
    ])
  })
  it('puts every building dark while the village is off', () => {
    const lit = litHouses({ enabled: true, on: false, houses }, buildings)
    expect(lit.byBuilding.get(1)).toBe(false)
  })
  it('shows nothing while the Light Controller is not in use', () => {
    const lit = litHouses({ enabled: false, on: true, houses }, buildings)
    expect(lit.houses).toEqual([])
  })
})
