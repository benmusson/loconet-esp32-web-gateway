/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import speedNotches from '../../../../../src/features/drive/utils/speedNotches'

describe('speedNotches', () => {
  it('runs from Stop to Brisk across the top speed', () => {
    expect(speedNotches(80)).toEqual([
      { word: 'Stop', speed: 0 },
      { word: 'Gentle', speed: 16 },
      { word: 'Steady', speed: 40 },
      { word: 'Brisk', speed: 68 },
    ])
  })
  it('names each notch as the readout names its speed', () => {
    const words = speedNotches(126).map((notch) => notch.word)
    expect(words).toEqual(['Stop', 'Gentle', 'Steady', 'Brisk'])
  })
})
