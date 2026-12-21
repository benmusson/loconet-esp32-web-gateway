/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import isPowered from '../../../src/utils/isPowered'

describe('isPowered', () => {
  it('is off only when the power is off or stopped', () => {
    expect(isPowered('on')).toBe(true)
    expect(isPowered('unknown')).toBe(true)
    expect(isPowered('off')).toBe(false)
    expect(isPowered('emergency_stop')).toBe(false)
  })
})
