/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type MapBox, reach } from '../mapBox'
import type { Placement } from '../placementPenalty'
import { along, type Direction } from '../plaqueSpot'

export const PLATFORM_DISTANCE = 15
export const PLATFORM_LENGTH = 76
export const STATION_HOUSE = { halfWidth: 22, halfHeight: 17, rise: 4 }

const PLATFORM_DEPTH = 10
const BEHIND_PLATFORM = PLATFORM_DISTANCE + PLATFORM_DEPTH / 2 + 2
const BESIDE_HOUSE = 4

export type BoardSpot = 'right' | 'left' | 'away'

export const BOARD_SPOTS: readonly BoardSpot[] = ['right', 'left', 'away']

/**
 * A station laid out as one group on one side of the track: the platform along the rail, the
 * station house right behind it, and the running-in board on its posts right beside the house,
 * to its right or left, or else just beyond it, away from the track.
 * @param point The station's spot on the track.
 * @param outward The side to build on, as a unit vector away from the track.
 * @param spot Where the board stands by the house.
 * @param board The board's size.
 * @param push How much further back from the platform to set the house and board.
 */
export default function stationGroup(
  point: Direction,
  outward: Direction,
  spot: BoardSpot,
  board: { width: number; height: number },
  push: number
): Placement & { platform: Direction } {
  const size = { halfWidth: board.width / 2, halfHeight: board.height / 2 }
  const back = BEHIND_PLATFORM + push
  const house = along(point, outward, back + reach(STATION_HOUSE, outward))
  const across = STATION_HOUSE.halfWidth + size.halfWidth + BESIDE_HOUSE
  const below = STATION_HOUSE.halfHeight + size.halfHeight + BESIDE_HOUSE
  const sign =
    spot === 'away'
      ? { x: house.x, y: house.y + (outward.y < 0 ? -below : below) }
      : { x: house.x + (spot === 'right' ? across : -across), y: house.y }
  const track = { x: Math.abs(outward.y), y: Math.abs(outward.x) }
  const platform = along(point, outward, PLATFORM_DISTANCE)
  const half = PLATFORM_LENGTH / 2
  const platformBox: MapBox = {
    ...platform,
    halfWidth: track.x * half + Math.abs(outward.x) * PLATFORM_DEPTH,
    halfHeight: track.y * half + Math.abs(outward.y) * PLATFORM_DEPTH,
  }
  return {
    label: { ...sign, ...size },
    building: { ...house, ...STATION_HOUSE },
    rest: [platformBox],
    platform,
  }
}
