/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageScenery } from '@loconet-web-gateway/api'

import clearOfTrack from '../clearOfTrack'
import sceneryBox from '../sceneryBox'
import type { TrackGeometry } from '../trackPoint'

const RAIL_CLEAR = 6

/**
 * Whether a piece of scenery may stand where it is: clear of the rails and its foot on the snow.
 * @param piece The piece.
 * @param geometry The track's shape.
 */
export function sceneryPlaceable(
  piece: VillageScenery,
  geometry: TrackGeometry
): boolean {
  const onSnow =
    piece.y > geometry.horizon &&
    piece.y <= geometry.height &&
    piece.x >= 0 &&
    piece.x <= geometry.width
  return onSnow && clearOfTrack(sceneryBox(piece), geometry, RAIL_CLEAR)
}

/**
 * The pieces of scenery that stand where none may: on the track or off the snow, as can happen when a new track is
 * laid under them. They stay where they are until moved.
 * @param scenery The scenery.
 * @param geometry The track's shape.
 * @returns The places in the list of those pieces.
 */
export default function sceneryOnTrack(
  scenery: readonly VillageScenery[],
  geometry: TrackGeometry
): number[] {
  return scenery.flatMap((piece, index) =>
    sceneryPlaceable(piece, geometry) ? [] : [index]
  )
}
