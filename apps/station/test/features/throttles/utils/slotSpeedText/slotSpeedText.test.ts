/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import slotSpeedText from '../../../../../src/features/throttles/utils/slotSpeedText'

describe('slotSpeedText', () => {
  it('names the emergency stop and shows other speeds as numbers', () => {
    expect(slotSpeedText(1)).toBe('emergency stop')
    expect(slotSpeedText(0)).toBe('0')
    expect(slotSpeedText(41)).toBe('40')
  })
})
