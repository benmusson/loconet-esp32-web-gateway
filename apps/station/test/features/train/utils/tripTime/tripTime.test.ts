/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import tripTime from '../../../../../src/features/train/utils/tripTime'

describe('tripTime', () => {
  it('counts down from when the estimate arrived', () => {
    expect(tripTime(30_000, 1_000, 11_000)).toEqual({
      at: 31_000,
      left: 20_000,
    })
  })
  it('never goes below zero', () => {
    expect(tripTime(5_000, 0, 9_000)?.left).toBe(0)
  })
  it('has nothing without an estimate', () => {
    expect(tripTime(null, 0, 0)).toBeNull()
  })
})
