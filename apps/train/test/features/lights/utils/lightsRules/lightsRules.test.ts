/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import lightsRules from '../../../../../src/features/lights/utils/lightsRules'

describe('lightsRules', () => {
  it('needs an address while the board is in use', () => {
    const config = { wled: { enabled: true, address: ' ' } }
    expect(lightsRules(config, null)['wled.address']).toBe(
      'Enter the Light Controller’s name or address.'
    )
  })
  it('needs nothing while the board is not in use', () => {
    expect(
      lightsRules({ wled: { enabled: false, address: '' } }, null)
    ).toEqual({})
  })
})
