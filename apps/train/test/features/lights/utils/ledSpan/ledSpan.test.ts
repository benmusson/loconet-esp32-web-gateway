/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageLights } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'

import ledSpan from '../../../../../src/features/lights/utils/ledSpan'

const lights = (first_led: number, led_count = 7) => ({
  ...Value.Create(VillageLights),
  first_led,
  led_count,
})

describe('ledSpan', () => {
  it('gives the first and last LED', () => {
    expect(ledSpan(lights(14))).toBe('LEDs 14–20')
    expect(ledSpan(lights(3, 1))).toBe('LED 3')
  })
})
