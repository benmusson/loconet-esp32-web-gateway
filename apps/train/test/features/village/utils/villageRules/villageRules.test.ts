/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import villageRules from '../../../../../src/features/village/utils/villageRules'
import { building, litBuilding } from '../../building'

const board = { version: '0.14.0', led_count: 224, segment_limit: 3 }

describe('villageRules', () => {
  it('passes buildings whose LEDs sit side by side', () => {
    const config = {
      buildings: [litBuilding(1, 0), building(2), litBuilding(3, 7)],
    }
    expect(villageRules(config, board)).toEqual({})
  })
  it('names the building whose LEDs another uses', () => {
    const bakery = litBuilding(1, 0, { name: 'Bakery' })
    if (bakery.lights) bakery.lights.led_count = 10
    const config = {
      buildings: [bakery, litBuilding(2, 20), litBuilding(3, 8)],
    }
    expect(villageRules(config, null)).toEqual({
      'buildings.2.lights.first_led': 'Uses LEDs of Bakery.',
    })
  })
  it('keeps lit buildings within the board once it is known', () => {
    const config = {
      buildings: [
        litBuilding(1, 0),
        litBuilding(2, 7),
        litBuilding(3, 14),
        litBuilding(4, 220),
      ],
    }
    expect(villageRules(config, board)).toEqual({
      'buildings.3.lights.first_led': 'The Light Controller has LEDs 0 to 223.',
      buildings: 'The Light Controller takes 3 buildings with lights at most.',
    })
    expect(villageRules(config, null)).toEqual({})
  })
  it('allows 32 buildings with lights', () => {
    const lit = (count: number) => ({
      buildings: Array.from({ length: count }, (_, index) =>
        litBuilding(index + 1, index * 7)
      ),
    })
    expect(villageRules(lit(32), null)).toEqual({})
    expect(villageRules(lit(33), null).buildings).toBe(
      'Give lights to 32 buildings or fewer.'
    )
  })
})
