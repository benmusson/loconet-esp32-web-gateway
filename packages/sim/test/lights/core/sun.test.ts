/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { sunDay, sunset } from '../../../src/lights/core/index.ts'

const near = (minute: number | null, expected: number) => {
  expect(minute).not.toBeNull()
  expect(Math.abs((minute ?? 0) - expected)).toBeLessThanOrEqual(2)
}

describe('sunset', () => {
  it('counts days from 1970', () => {
    expect(sunDay(1970, 1, 1)).toBe(0)
    expect(sunDay(2026, 12, 22)).toBe(20809)
  })

  it('matches published times', () => {
    near(sunset(sunDay(2026, 12, 21), 5151, -13), 15 * 60 + 53)
    near(sunset(sunDay(2026, 12, 22), 4188, -8763), 22 * 60 + 23)
    near(sunset(sunDay(2026, 12, 21), -3387, 15121), 9 * 60 + 5)
    near(sunset(sunDay(2026, 6, 21), 4071, -7401), 24 * 60 + 31)
  })

  it('has none in polar night', () => {
    expect(sunset(sunDay(2026, 12, 21), 6965, 1896)).toBeNull()
  })
})
