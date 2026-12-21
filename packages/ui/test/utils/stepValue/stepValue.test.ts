/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import stepValue from '../../../src/utils/stepValue'

describe('stepValue', () => {
  it('steps up and down by one', () => {
    expect(stepValue(4, 1, { min: 0, max: 10 })).toBe(5)
    expect(stepValue(4, -1, { min: 0, max: 10 })).toBe(3)
  })
  it('lands on a multiple of the step', () => {
    const range = { min: 0, max: 100, step: 5 }
    expect(stepValue(7, 1, range)).toBe(10)
    expect(stepValue(7, -1, range)).toBe(5)
    expect(stepValue(10, 1, range)).toBe(15)
    expect(stepValue(10, -1, range)).toBe(5)
  })
  it('stays within the range', () => {
    expect(stepValue(10, 1, { min: 0, max: 10 })).toBe(10)
    expect(stepValue(1, -1, { min: 1, max: 10, step: 5 })).toBe(1)
    expect(stepValue(5000, -1, { min: 1, max: 2048 })).toBe(2048)
  })
  it('starts again from the lowest when the value is not a number', () => {
    expect(stepValue(Number.NaN, 1, { min: 5, max: 600 })).toBe(5)
    expect(stepValue(Number.NaN, -1, { min: 5, max: 600 })).toBe(5)
  })
})
