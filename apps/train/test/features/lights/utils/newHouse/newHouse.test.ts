/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import newHouse from '../../../../../src/features/lights/utils/newHouse'
import { house } from '../../house'

describe('newHouse', () => {
  it('starts after the last LED in use, with seven LEDs and a candle look', () => {
    const added = newHouse([house('Bakery', 14), house('Inn', 0)])
    expect(added).toMatchObject({
      name: 'House 3',
      first_led: 21,
      led_count: 7,
      building: null,
      look: { effect: 'Candle Multi' },
    })
  })
  it('starts at the first LED when there are no houses', () => {
    expect(newHouse([]).first_led).toBe(0)
  })
})
