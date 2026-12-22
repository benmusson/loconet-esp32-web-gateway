/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import lightsRules from '../../../../../src/features/lights/utils/lightsRules'
import { house, lightsConfig } from '../../house'

const board = { version: '0.14.0', led_count: 224, segment_limit: 3 }

describe('lightsRules', () => {
  it('passes houses side by side', () => {
    const config = lightsConfig([house('Bakery', 0), house('Inn', 7)])
    expect(lightsRules(config, board)).toEqual({})
  })
  it('names the house whose LEDs another uses', () => {
    const config = lightsConfig([
      house('Bakery', 0, { led_count: 10 }),
      house('Inn', 20),
      house('Toy Shop', 8),
    ])
    expect(lightsRules(config, null)).toEqual({
      'houses.2.first_led': 'Uses LEDs of Bakery.',
    })
  })
  it('needs an address while the board is in use', () => {
    const config = {
      ...lightsConfig([]),
      wled: { enabled: true, address: ' ' },
    }
    expect(lightsRules(config, null)['wled.address']).toBe(
      'Enter the board’s name or address.'
    )
  })
  it('keeps houses within the board once it is known', () => {
    const config = lightsConfig([
      house('Bakery', 0),
      house('Inn', 7),
      house('Mill', 14),
      house('Church', 220),
    ])
    expect(lightsRules(config, board)).toEqual({
      'houses.3.first_led': 'The board has LEDs 0 to 223.',
      houses: 'The board takes 3 houses at most.',
    })
    expect(lightsRules(config, null)).toEqual({})
  })
})
