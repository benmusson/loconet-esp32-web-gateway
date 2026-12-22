/* SPDX-License-Identifier: GPL-3.0-or-later */
import { LightsConfig } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'

import lightsRules from '../../../../../src/features/lights/utils/lightsRules'

describe('lightsRules', () => {
  it('needs an address while the board is in use', () => {
    const config = {
      ...Value.Create(LightsConfig),
      wled: { enabled: true, address: ' ' },
    }
    expect(lightsRules(config, null)['wled.address']).toBe(
      'Enter the Light Controller’s name or address.'
    )
  })
  it('needs nothing while the board is not in use', () => {
    expect(
      lightsRules(
        {
          ...Value.Create(LightsConfig),
          wled: { enabled: false, address: '' },
        },
        null
      )
    ).toEqual({})
  })
})
