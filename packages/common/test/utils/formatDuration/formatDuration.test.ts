/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatDuration from '../../../src/utils/formatDuration'

describe('formatDuration', () => {
  it('shows the two largest units in words', () => {
    expect(formatDuration(59_000)).toBe('59 s')
    expect(formatDuration(70_000)).toBe('1 min 10 s')
    expect(formatDuration(1_291_000)).toBe('21 min 31 s')
    expect(formatDuration(7_500_000)).toBe('2 h 5 min')
    expect(formatDuration(273_600_000)).toBe('3 d 4 h')
  })
  it('leaves out a second unit of zero', () => {
    expect(formatDuration(120_000)).toBe('2 min')
    expect(formatDuration(3_600_000)).toBe('1 h')
  })
  it('rounds to the nearest second', () => {
    expect(formatDuration(58_890)).toBe('59 s')
  })
  it('shows a negative duration as none', () => {
    expect(formatDuration(-5_000)).toBe('0 s')
  })
})
