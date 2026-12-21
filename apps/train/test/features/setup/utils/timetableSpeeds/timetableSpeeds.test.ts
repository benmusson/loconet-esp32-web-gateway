/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import speedLevel, {
  timetableSpeeds,
} from '../../../../../src/features/setup/utils/timetableSpeeds'

describe('timetableSpeeds', () => {
  it('sets the three speeds as shares of the top speed', () => {
    expect(timetableSpeeds('medium', 100)).toEqual({
      leisurely_speed: 35,
      regular_speed: 55,
      express_speed: 75,
    })
  })
  it('finds the level nearest the regular speed', () => {
    expect(speedLevel(36, 100)).toBe('slow')
    expect(speedLevel(60, 100)).toBe('medium')
    expect(speedLevel(90, 100)).toBe('fast')
  })
})
