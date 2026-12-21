/* SPDX-License-Identifier: GPL-3.0-or-later */
import trackPoint, { type TrackGeometry } from '../trackPoint'

export interface OffsetPoint {
  x: number
  y: number
}

/**
 * A point beside the track: positive distances go outside the loop, negative ones inside.
 * @param fraction Where along the track, 0 to 1.
 * @param distance How far from the track.
 * @param geometry The track's shape.
 */
export default function offsetPoint(
  fraction: number,
  distance: number,
  geometry: TrackGeometry
): OffsetPoint {
  const point = trackPoint(fraction, geometry)
  const radians = ((point.angle - 90) * Math.PI) / 180
  return {
    x: point.x + distance * Math.cos(radians),
    y: point.y + distance * Math.sin(radians),
  }
}
