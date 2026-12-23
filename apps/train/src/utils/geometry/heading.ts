/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from './point'

const RADIANS = Math.PI / 180

/**
 * A heading in degrees from 0 up to 360.
 * @param heading Any heading in degrees.
 */
export function normalizeHeading(heading: number): number {
  const turned = heading % 360
  return turned < 0 ? (turned + 360) % 360 : turned + 0
}

/**
 * The shortest turn from one heading to another, in degrees from -180 up to 180, clockwise positive.
 * @param from The heading it turns from.
 * @param to The heading it turns to.
 */
export function headingDelta(from: number, to: number): number {
  return normalizeHeading(to - from + 180) - 180
}

/**
 * The heading the other way, from 0 up to 360.
 * @param heading A heading from 0 up to 360.
 */
export function oppositeHeading(heading: number): number {
  return (heading + 180) % 360
}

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
