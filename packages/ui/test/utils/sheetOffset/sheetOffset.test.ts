/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import sheetOffset from '../../../src/utils/sheetOffset'

const DETENTS = [200, 450, 780]

describe('sheetOffset', () => {
  it('follows the finger between the detents', () => {
    expect(sheetOffset(300, DETENTS, false)).toBe(300)
  })
  it('stretches above the tallest detent', () => {
    const offset = sheetOffset(-50, DETENTS, false)
    expect(offset).toBeLessThan(0)
    expect(offset).toBeGreaterThan(-50)
  })
  it('stretches below the lowest detent unless it can close', () => {
    expect(sheetOffset(700, DETENTS, false)).toBeLessThan(700)
    expect(sheetOffset(700, DETENTS, true)).toBe(700)
  })
})
