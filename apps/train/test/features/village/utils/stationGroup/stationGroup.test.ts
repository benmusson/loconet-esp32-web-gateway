/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import stationGroup, {
  PLATFORM_DISTANCE,
  PLATFORM_LENGTH,
  STATION_HOUSE,
} from '../../../../../src/features/village/utils/stationGroup'

const point = { x: 400, y: 170 }
const down = { x: 0, y: 1 }
const board = { width: 100, height: 30 }

describe('stationGroup', () => {
  it('puts the platform along the rail and the house right behind it', () => {
    const group = stationGroup(point, down, 'right', board, 0)
    expect(group.platform).toEqual({ x: 400, y: 170 + PLATFORM_DISTANCE })
    expect(group.rest[0].halfWidth).toBe(PLATFORM_LENGTH / 2)
    expect(group.building.x).toBe(400)
    const houseTop = group.building.y - STATION_HOUSE.halfHeight
    expect(houseTop).toBeGreaterThan(group.platform.y)
    expect(houseTop - group.platform.y).toBeLessThan(10)
  })
  it('stands the board beside the house, right or left', () => {
    const right = stationGroup(point, down, 'right', board, 0)
    const left = stationGroup(point, down, 'left', board, 0)
    expect(right.label.y).toBe(right.building.y)
    expect(right.label.x - right.building.x).toBe(
      STATION_HOUSE.halfWidth + 50 + 4
    )
    expect(left.label.x).toBeLessThan(left.building.x)
  })
  it('stands the board beyond the house, away from the track', () => {
    const below = stationGroup(point, down, 'away', board, 0)
    expect(below.label.x).toBe(below.building.x)
    expect(below.label.y).toBeGreaterThan(below.building.y)
    const above = stationGroup(point, { x: 0, y: -1 }, 'away', board, 0)
    expect(above.label.y).toBeLessThan(above.building.y)
  })
  it('sets house and board further back when pushed', () => {
    const near = stationGroup(point, down, 'right', board, 0)
    const far = stationGroup(point, down, 'right', board, 10)
    expect(far.building.y - near.building.y).toBe(10)
    expect(far.platform).toEqual(near.platform)
  })
})
