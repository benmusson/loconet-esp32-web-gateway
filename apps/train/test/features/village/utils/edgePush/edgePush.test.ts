/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import edgePush from '../../../../../src/features/village/utils/edgePush'

const area = { width: 375, height: 812, top: 100, bottom: 90 }

describe('edgePush', () => {
  it('leaves the map still away from the edges', () => {
    expect(edgePush({ x: 180, y: 400 }, area)).toEqual({ x: 0, y: 0 })
  })
  it('pans towards the finger near an edge, faster closer to it', () => {
    expect(edgePush({ x: 180, y: 100 }, area).y).toBe(12)
    expect(edgePush({ x: 180, y: 128 }, area).y).toBe(6)
    expect(edgePush({ x: 370, y: 400 }, area).x).toBeLessThan(0)
    expect(edgePush({ x: 180, y: 722 }, area).y).toBe(-12)
  })
})
