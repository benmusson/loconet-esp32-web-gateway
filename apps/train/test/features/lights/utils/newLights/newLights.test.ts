/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import newLights from '../../../../../src/features/lights/utils/newLights'
import { building, litBuilding } from '../../../village/building'

describe('newLights', () => {
  it('starts after the last LED in use, with seven LEDs and a candle look', () => {
    const lights = newLights([
      litBuilding(1, 14),
      litBuilding(2, 0),
      building(3),
    ])
    expect(lights).toMatchObject({
      first_led: 21,
      led_count: 7,
      look: { effect: 'Candle Multi' },
    })
  })
  it('starts at the first LED when no building has lights', () => {
    expect(newLights([building(1)]).first_led).toBe(0)
  })
})
