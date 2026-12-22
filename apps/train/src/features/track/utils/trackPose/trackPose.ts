/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../village/utils/villagePlan'

/** Where the track is and which way it runs there, the heading in degrees clockwise from the right on the map. */
export interface TrackPose {
  x: number
  y: number
  heading: number
}

const RADIANS = Math.PI / 180

/**
 * One map unit along a heading.
 * @param heading Degrees clockwise from the right on the map.
 */
export function headingVector(heading: number): MapPoint {
  return { x: Math.cos(heading * RADIANS), y: Math.sin(heading * RADIANS) }
}

/**
 * The heading from one point towards another, in degrees from 0 up to 360.
 * @param from Where it starts.
 * @param to Where it points.
 */
export function headingBetween(from: MapPoint, to: MapPoint): number {
  const degrees = Math.atan2(to.y - from.y, to.x - from.x) / RADIANS
  return (degrees + 360) % 360
}

/**
 * A point some distance along a heading.
 * @param point Where to start.
 * @param heading Degrees clockwise from the right on the map.
 * @param distance How far, in map units.
 */
export function pointAlong(
  point: MapPoint,
  heading: number,
  distance: number
): MapPoint {
  const step = headingVector(heading)
  return { x: point.x + step.x * distance, y: point.y + step.y * distance }
}
