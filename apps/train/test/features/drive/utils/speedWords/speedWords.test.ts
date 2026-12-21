/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import speedWords from '../../../../../src/features/drive/utils/speedWords'

describe('speedWords', () => {
  it('names speeds by their share of the limit', () => {
    expect(speedWords(0, 80)).toEqual({ word: 'Stopped', percent: 0 })
    expect(speedWords(16, 80)).toEqual({ word: 'Gentle', percent: 20 })
    expect(speedWords(40, 80)).toEqual({ word: 'Steady', percent: 50 })
    expect(speedWords(80, 80)).toEqual({ word: 'Brisk', percent: 100 })
  })
  it('never goes over 100 percent', () => {
    expect(speedWords(120, 80).percent).toBe(100)
  })
})
