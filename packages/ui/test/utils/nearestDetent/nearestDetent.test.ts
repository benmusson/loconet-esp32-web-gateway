/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import nearestDetent from '../../../src/utils/nearestDetent'

const DETENTS = [200, 450, 780]

describe('nearestDetent', () => {
  it('settles at the closest detent when let go gently', () => {
    expect(nearestDetent(DETENTS, 300, 0)).toBe(0)
    expect(nearestDetent(DETENTS, 400, 0)).toBe(1)
    expect(nearestDetent(DETENTS, 700, 0)).toBe(2)
  })
  it('moves on a step when flicked', () => {
    expect(nearestDetent(DETENTS, 260, 1.5)).toBe(1)
    expect(nearestDetent(DETENTS, 440, -1.5)).toBe(0)
  })
  it('closes a dismissible sheet flung down', () => {
    expect(nearestDetent([300], 200, -1.5, true)).toBe('close')
    expect(nearestDetent([300], 280, 0, true)).toBe(0)
  })
  it('never closes a sheet that is not dismissible', () => {
    expect(nearestDetent(DETENTS, 20, -3)).toBe(0)
  })
})
