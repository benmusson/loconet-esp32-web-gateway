/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import signalQuality from '../../../../../src/features/system/utils/signalQuality'

describe('signalQuality', () => {
  it('rates a strong signal excellent', () => {
    expect(signalQuality(-48)).toEqual({
      label: 'Excellent',
      fraction: 0.7,
      tone: 'success',
    })
  })
  it('rates weaker signals lower', () => {
    expect(signalQuality(-60).label).toBe('Good')
    expect(signalQuality(-70).tone).toBe('warning')
    expect(signalQuality(-85).label).toBe('Weak')
  })
  it('keeps the fraction between 0 and 1', () => {
    expect(signalQuality(-100).fraction).toBe(0)
    expect(signalQuality(-20).fraction).toBe(1)
  })
})
