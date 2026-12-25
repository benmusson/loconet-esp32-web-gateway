/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import loopArea from '../../../../../src/features/track/utils/loopArea'

const square = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
  { x: 0, y: 10 },
]

describe('loopArea', () => {
  it('is positive running clockwise on the map and negative the other way', () => {
    expect(loopArea(square)).toBe(100)
    expect(loopArea([...square].reverse())).toBe(-100)
  })
})
