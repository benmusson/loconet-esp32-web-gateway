/* SPDX-License-Identifier: GPL-3.0-or-later */
import offsetPoint from '../offsetPoint'
import onGround from '../onGround'
import type { TrackGeometry } from '../trackPoint'

const DISTANCE = 15
const MARGIN = 10

/**
 * Where the gas lamps along the line stand, one where each zone begins: outside the loop where
 * there is ground there, inside it otherwise.
 * @param starts Where each zone begins, as fractions of the loop.
 * @param geometry The track's shape.
 */
export default function lampSpots(
  starts: readonly number[],
  geometry: TrackGeometry
): { x: number; y: number }[] {
  return starts.map((start) => {
    const outside = offsetPoint(start, DISTANCE, geometry)
    return onGround(outside, geometry, MARGIN)
      ? outside
      : offsetPoint(start, -DISTANCE, geometry)
  })
}
