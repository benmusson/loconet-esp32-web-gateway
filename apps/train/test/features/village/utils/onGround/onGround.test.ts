/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import onGround from '../../../../../src/features/village/utils/onGround'

const drawing = { width: 800, height: 340, horizon: 50 }

describe('onGround', () => {
  it('is true on the snow away from the edges', () => {
    expect(onGround({ x: 400, y: 200 }, drawing, 10)).toBe(true)
  })
  it('is false in the sky', () => {
    expect(onGround({ x: 400, y: 40 }, drawing, 10)).toBe(false)
  })
  it('is false within the margin of a side or the bottom', () => {
    expect(onGround({ x: 5, y: 200 }, drawing, 10)).toBe(false)
    expect(onGround({ x: 795, y: 200 }, drawing, 10)).toBe(false)
    expect(onGround({ x: 400, y: 335 }, drawing, 10)).toBe(false)
  })
})
