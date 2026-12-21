/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import lightsAt from '../../../../../src/features/settings/utils/lightsAt'

const { functions } = trainConfig().train

describe('lightsAt', () => {
  it('moves the lights to one button and makes it a toggle', () => {
    expect(lightsAt(functions, 1)).toEqual([
      { number: 0, label: 'Lights', momentary: false, lights: false },
      { number: 1, label: 'Bell', momentary: false, lights: true },
    ])
  })
  it('takes the lights off every button', () => {
    expect(lightsAt(functions, null).some((button) => button.lights)).toBe(
      false
    )
  })
})
