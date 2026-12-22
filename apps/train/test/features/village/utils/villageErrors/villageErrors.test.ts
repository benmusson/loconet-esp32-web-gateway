/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import villageErrors, {
  villageToSave,
} from '../../../../../src/features/village/utils/villageErrors'
import { building, litBuilding } from '../../building'

describe('villageErrors', () => {
  it('reports schema problems beside their fields', () => {
    const lit = litBuilding(1, 0)
    if (lit.lights) lit.lights.led_count = 40
    const config = {
      buildings: [lit, building(2, { name: 'x'.repeat(30) })],
      track: DEFAULT_TRACK,
      scenery: [],
      scenery_saved: true,
    }
    expect(villageErrors(config, null)).toEqual({
      'buildings.0.lights.led_count': 'Enter a whole number from 1 to 32.',
      'buildings.1.name': 'Use 23 characters or fewer.',
    })
  })
  it('saves names without spaces round them', () => {
    const config = {
      buildings: [building(1, { name: ' Bakery ' })],
      track: DEFAULT_TRACK,
      scenery: [],
      scenery_saved: true,
    }
    expect(villageErrors(config, null)).toEqual({})
    expect(villageToSave(config).buildings[0].name).toBe('Bakery')
  })
})
