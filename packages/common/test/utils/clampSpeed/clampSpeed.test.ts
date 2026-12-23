/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import clampSpeed, { SPEED_MAX } from '../../../src/utils/clampSpeed'

describe('clampSpeed', () => {
  it('keeps speeds in 0..126', () => {
    expect(clampSpeed(-3)).toBe(0)
    expect(clampSpeed(200)).toBe(SPEED_MAX)
    expect(clampSpeed(64)).toBe(64)
  })
  it('rounds to whole steps', () => {
    expect(clampSpeed(12.6)).toBe(13)
  })
  it('keeps to a lower limit', () => {
    expect(clampSpeed(90, 80)).toBe(80)
  })
})
