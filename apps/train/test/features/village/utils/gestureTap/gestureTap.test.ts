/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import gestureTap from '../../../../../src/features/village/utils/gestureTap'

describe('gestureTap', () => {
  it('counts a tap once the finger lifts', () => {
    expect(gestureTap({ tap: true, down: false })).toBe(true)
  })
  it('ignores a drag and a finger still down', () => {
    expect(gestureTap({ tap: false, down: false })).toBe(false)
    expect(gestureTap({ tap: true, down: true })).toBe(false)
  })
})
