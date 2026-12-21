/* SPDX-License-Identifier: GPL-3.0-or-later */
import { holds, type MapBox } from '../mapBox'
import type { TrackGeometry } from '../trackPoint'

/**
 * Whether a box keeps off the rails: no part of the track's middle line comes within a margin of
 * it.
 * @param box The box, in drawing units.
 * @param geometry The track's shape.
 * @param margin How close the track's middle line may come.
 */
export default function clearOfTrack(
  box: MapBox,
  geometry: TrackGeometry,
  margin: number
): boolean {
  return !geometry.points.some((point) => holds(box, point, margin))
}
