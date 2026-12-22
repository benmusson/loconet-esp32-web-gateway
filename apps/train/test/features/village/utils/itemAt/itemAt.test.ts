/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import buildingBox from '../../../../../src/features/village/utils/buildingBox'
import itemAt from '../../../../../src/features/village/utils/itemAt'
import { building } from '../../building'

const items = [
  building(1, { x: 100, y: 79 }),
  building(2, { x: 130, y: 79 }),
  building(3, { x: 108, y: 90 }),
].map((each) => ({ id: each.id, x: each.x, y: each.y, box: buildingBox(each) }))

describe('itemAt', () => {
  it('picks the item under the finger, the one in front when they overlap', () => {
    expect(itemAt(items, { x: 130, y: 60 }, 0)?.id).toBe(2)
    expect(itemAt(items, { x: 104, y: 70 }, 0)?.id).toBe(3)
  })
  it('picks the nearest within reach, or none', () => {
    expect(itemAt(items, { x: 145, y: 60 }, 6)?.id).toBe(2)
    expect(itemAt(items, { x: 145, y: 60 }, 2)).toBeNull()
  })
})
