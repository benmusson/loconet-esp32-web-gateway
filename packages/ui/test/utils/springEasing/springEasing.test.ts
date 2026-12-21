/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import springEasing from '../../../src/utils/springEasing'

function stops(easing: string): number[] {
  return easing.slice('linear('.length, -1).split(', ').map(Number)
}

describe('springEasing', () => {
  it('runs from 0 to 1', () => {
    const values = stops(springEasing().easing)
    expect(values[0]).toBe(0)
    expect(values.at(-1)).toBe(1)
  })
  it('overshoots a little when lightly damped', () => {
    const peak = Math.max(...stops(springEasing(0.35, 0.7).easing))
    expect(peak).toBeGreaterThan(1)
    expect(peak).toBeLessThan(1.1)
  })
  it('never overshoots when critically damped', () => {
    expect(Math.max(...stops(springEasing(0.35, 1).easing))).toBe(1)
  })
  it('reaches its target before the last stop when critically damped', () => {
    expect(stops(springEasing(0.35, 1).easing).at(-2)).toBeGreaterThan(0.998)
  })
  it('settles in about the time a sheet takes', () => {
    const { durationMs } = springEasing(0.35, 1)
    expect(durationMs).toBeGreaterThan(300)
    expect(durationMs).toBeLessThan(900)
  })
})
