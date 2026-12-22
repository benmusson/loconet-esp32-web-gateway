/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { isNativeBackSwipe } from '../../../src/utils/nativeBackSwipe'

describe('isNativeBackSwipe', () => {
  it('counts a history move during an edge touch or just after it', () => {
    expect(
      isNativeBackSwipe({ touching: true, endedAt: -Infinity }, 5000)
    ).toBe(true)
    expect(isNativeBackSwipe({ touching: false, endedAt: 4600 }, 5000)).toBe(
      true
    )
  })
  it('leaves other history moves to the app', () => {
    expect(isNativeBackSwipe({ touching: false, endedAt: 1000 }, 5000)).toBe(
      false
    )
  })
})
