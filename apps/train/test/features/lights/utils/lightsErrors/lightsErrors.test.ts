/* SPDX-License-Identifier: GPL-3.0-or-later */
import { LightsConfig } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'

import lightsErrors, {
  lightsToSave,
} from '../../../../../src/features/lights/utils/lightsErrors'

describe('lightsErrors', () => {
  it('reports schema problems beside their fields', () => {
    const config = {
      ...Value.Create(LightsConfig),
      wled: { enabled: true, address: 'wled village' },
    }
    expect(lightsErrors(config, null)).toEqual({
      'wled.address':
        'Use letters, digits, dots and dashes, and a colon before a port.',
    })
  })
  it('saves the address without spaces round it', () => {
    const config = {
      ...Value.Create(LightsConfig),
      wled: { enabled: true, address: ' 192.168.4.2:8080 ' },
    }
    expect(lightsErrors(config, null)).toEqual({})
    expect(lightsToSave(config).wled.address).toBe('192.168.4.2:8080')
  })
})
