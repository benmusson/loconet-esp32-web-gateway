/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import lightsErrors, {
  lightsToSave,
} from '../../../../../src/features/lights/utils/lightsErrors'
import { house, lightsConfig } from '../../house'

describe('lightsErrors', () => {
  it('reports schema problems beside their fields', () => {
    const config = {
      ...lightsConfig([house(' ', 0, { led_count: 40 })]),
      wled: { enabled: true, address: 'wled village' },
    }
    expect(lightsErrors(config, null)).toEqual({
      'wled.address':
        'Use letters, digits, dots and dashes, and a colon before a port.',
      'houses.0.name': 'Enter a name.',
      'houses.0.led_count': 'Enter a whole number from 1 to 32.',
    })
  })
  it('saves names and the address without spaces round them', () => {
    const config = {
      ...lightsConfig([house(' Bakery ', 0)]),
      wled: { enabled: true, address: ' 192.168.4.2:8080 ' },
    }
    expect(lightsErrors(config, null)).toEqual({})
    const saved = lightsToSave(config)
    expect(saved.wled.address).toBe('192.168.4.2:8080')
    expect(saved.houses[0].name).toBe('Bakery')
  })
})
