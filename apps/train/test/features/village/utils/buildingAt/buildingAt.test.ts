/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buildingAt from '../../../../../src/features/village/utils/buildingAt'
import { building } from '../../building'

const buildings = [
  building(1, { x: 100, y: 79 }),
  building(2, { x: 130, y: 79 }),
  building(3, { x: 108, y: 90 }),
]

describe('buildingAt', () => {
  it('picks the building under the finger, the one in front when they overlap', () => {
    expect(buildingAt(buildings, { x: 130, y: 60 }, 0)?.id).toBe(2)
    expect(buildingAt(buildings, { x: 104, y: 70 }, 0)?.id).toBe(3)
  })
  it('picks the nearest within reach, or none', () => {
    expect(buildingAt(buildings, { x: 145, y: 60 }, 6)?.id).toBe(2)
    expect(buildingAt(buildings, { x: 145, y: 60 }, 2)).toBeNull()
  })
})
