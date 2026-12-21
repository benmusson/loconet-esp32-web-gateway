/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import departureSeconds from '../../../../../src/features/status/utils/departureSeconds'

describe('departureSeconds', () => {
  it('counts down from when the status arrived', () => {
    expect(departureSeconds(6_000, 1_000, 1_000)).toBe(6)
    expect(departureSeconds(6_000, 1_000, 3_500)).toBe(4)
  })
  it('never goes below zero', () => {
    expect(departureSeconds(2_000, 0, 9_000)).toBe(0)
  })
  it('is null when not waiting', () => {
    expect(departureSeconds(null, 0, 0)).toBeNull()
    expect(departureSeconds(5_000, null, 0)).toBeNull()
  })
})
