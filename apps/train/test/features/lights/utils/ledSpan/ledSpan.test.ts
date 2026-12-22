/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import ledSpan from '../../../../../src/features/lights/utils/ledSpan'
import { house } from '../../house'

describe('ledSpan', () => {
  it('gives the first and last LED', () => {
    expect(ledSpan(house('Inn', 14))).toBe('LEDs 14–20')
    expect(ledSpan(house('Lamp', 3, { led_count: 1 }))).toBe('LED 3')
  })
})
