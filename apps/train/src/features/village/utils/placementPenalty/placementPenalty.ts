/* SPDX-License-Identifier: GPL-3.0-or-later */
import clearOfTrack from '../clearOfTrack'
import { type MapBox, overlaps } from '../mapBox'
import onGround, { boxOnGround } from '../onGround'
import type { TrackGeometry } from '../trackPoint'

export interface Placement {
  label: MapBox
  building: MapBox
  rest: MapBox[]
}

const RAIL_MARGIN = 9
const MARGIN = 14
const SKY_MARGIN = 6
const OFF_GROUND = 32

/**
 * How badly a zone's scenery would sit in one spot, lowest best: worst when any of it stands in the sky, then when
 * its name lands on the rails, then its building, then when it lands on scenery already placed, then when the
 * building is near an edge.
 * @param placement The boxes of the name, the building and anything else the zone puts down.
 * @param geometry The track's shape.
 * @param taken What is already placed.
 */
export default function placementPenalty(
  { label, building, rest }: Placement,
  geometry: TrackGeometry,
  taken: readonly MapBox[]
): number {
  const own = [label, building, ...rest]
  const crowded = own.some((box) => taken.some((other) => overlaps(box, other)))
  return (
    (crowded ? 8 : 0) +
    (clearOfTrack(label, geometry, RAIL_MARGIN) ? 0 : 12) +
    (clearOfTrack(building, geometry, RAIL_MARGIN) ? 0 : 10) +
    (onGround(building, geometry, MARGIN) ? 0 : 1) +
    (own.every((box) => boxOnGround(box, geometry, SKY_MARGIN))
      ? 0
      : OFF_GROUND)
  )
}
