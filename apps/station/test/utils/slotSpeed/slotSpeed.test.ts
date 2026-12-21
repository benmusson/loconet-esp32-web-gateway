/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import slotSpeed from '../../../src/utils/slotSpeed'

describe('slotSpeed', () => {
  it('reads 0 as stopped and 1 as an emergency stop', () => {
    expect(slotSpeed(0)).toBe(0)
    expect(slotSpeed(1)).toBe('emergency_stop')
  })
  it('maps 2..127 to throttle speeds 1..126', () => {
    expect(slotSpeed(2)).toBe(1)
    expect(slotSpeed(127)).toBe(126)
  })
})
