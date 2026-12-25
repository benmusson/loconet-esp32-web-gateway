/* SPDX-License-Identifier: GPL-3.0-or-later */
import clearOfTrack from '../clearOfTrack'
import offsetPoint from '../offsetPoint'
import onGround from '../onGround'
import sceneryBox from '../sceneryBox'
import type { TrackGeometry } from '../trackPoint'

const NEAR = 15
const FAR = 27
const MARGIN = 10
const RAIL_CLEAR = 9
const SHIFTS = [0, 0.006, -0.006, 0.012, -0.012, 0.02, -0.02, 0.03, -0.03]
const SIDES = [NEAR, FAR, -NEAR, -FAR]

function fits(spot: { x: number; y: number }, geometry: TrackGeometry) {
  const lamp = sceneryBox({ kind: 'lamp', ...spot, size: 100 })
  return (
    onGround(spot, geometry, MARGIN) && clearOfTrack(lamp, geometry, RAIL_CLEAR)
  )
}

/**
 * Where the gas lamps along the line stand, one where each zone begins, each lamp clear of every part of the track
 * and on the snow: outside the loop, a little or further out, else inside it, else the same a little along the loop
 * either way. A lamp that fits nowhere near its zone's start is left out.
 * @param starts Where each zone begins, as fractions of the loop.
 * @param geometry The track's shape.
 */
export default function lampSpots(
  starts: readonly number[],
  geometry: TrackGeometry
): { x: number; y: number }[] {
  return starts.flatMap((start) => {
    for (const shift of SHIFTS) {
      for (const side of SIDES) {
        const spot = offsetPoint(start + shift, side, geometry)
        if (fits(spot, geometry)) return [spot]
      }
    }
    return []
  })
}
