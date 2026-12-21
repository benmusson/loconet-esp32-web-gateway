/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import modeLabel from '../../../../../src/features/train/utils/modeLabel'

describe('modeLabel', () => {
  it('labels both modes', () => {
    expect(modeLabel('timetable')).toBe('Timetable')
    expect(modeLabel('manual')).toBe('Driven by hand')
  })
})
