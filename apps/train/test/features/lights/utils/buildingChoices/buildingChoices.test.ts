/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buildingChoices from '../../../../../src/features/lights/utils/buildingChoices'
import { DRAWN_HOUSES } from '../../../../../src/features/village/utils/drawnHouses'
import { house } from '../../house'

const drawn = DRAWN_HOUSES.slice(0, 2)

describe('buildingChoices', () => {
  it('offers none, then each drawn house, marking the ones in use', () => {
    const houses = [
      house('Bakery', 0, { building: 'rocks-1' }),
      house('Inn', 7, { building: 'rocks-2' }),
    ]
    expect(buildingChoices(drawn, houses, 1)).toEqual([
      { value: '', label: 'None' },
      { value: 'rocks-1', label: 'By the rocks 1, timbered house (Bakery)' },
      { value: 'rocks-2', label: 'By the rocks 2, shop' },
    ])
  })
  it('keeps a house’s own building when the map no longer draws it', () => {
    const houses = [house('Bakery', 0, { building: 'front-9' })]
    expect(buildingChoices(drawn, houses, 0).at(-1)).toEqual({
      value: 'front-9',
      label: 'front-9',
    })
  })
})
