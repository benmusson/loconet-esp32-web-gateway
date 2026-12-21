/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type MapBox, reach } from '../mapBox'
import type { Placement } from '../placementPenalty'

export interface Direction {
  x: number
  y: number
}

export const BUILDING = { halfWidth: 17, halfHeight: 19, rise: 5 }

const TRACK_CLEAR = 11
const GAP = 3

export const along = (
  point: Direction,
  direction: Direction,
  distance: number
) => ({
  x: point.x + direction.x * distance,
  y: point.y + direction.y * distance,
})

/**
 * Where a zone's nameplate and building go on one side of the track: the plate just clear of
 * the rails, the building just beyond it.
 * @param point The middle of the zone's stretch of track.
 * @param outward The side to put them, as a unit vector away from the track.
 * @param label The nameplate's size.
 * @param push How much further from the track to set them.
 */
export default function plaqueSpot(
  point: Direction,
  outward: Direction,
  label: { width: number; height: number },
  push: number
): Placement {
  const size = { halfWidth: label.width / 2, halfHeight: label.height / 2 }
  const plaque = along(
    point,
    outward,
    TRACK_CLEAR + push + reach(size, outward)
  )
  const building = along(
    plaque,
    outward,
    reach(size, outward) + GAP + reach(BUILDING, outward)
  )
  const box = (middle: Direction, half: typeof size): MapBox => ({
    ...middle,
    ...half,
  })
  return {
    label: box(plaque, size),
    building: box(building, BUILDING),
    rest: [],
  }
}
