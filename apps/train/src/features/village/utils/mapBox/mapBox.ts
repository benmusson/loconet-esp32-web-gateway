/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../../utils/geometry'

export interface MapBox {
  x: number
  y: number
  halfWidth: number
  halfHeight: number
}

/**
 * How far an upright box reaches from its middle in a direction: the distance to keep between a
 * line and the box's middle so the box just clears the line.
 * @param box The box.
 * @param direction A unit vector.
 */
export function reach(
  box: Pick<MapBox, 'halfWidth' | 'halfHeight'>,
  direction: { x: number; y: number }
): number {
  return (
    Math.abs(direction.x) * box.halfWidth +
    Math.abs(direction.y) * box.halfHeight
  )
}

/**
 * Whether two upright boxes overlap.
 * @param a One box.
 * @param b Another box.
 */
export function overlaps(a: MapBox, b: MapBox): boolean {
  return (
    Math.abs(a.x - b.x) < a.halfWidth + b.halfWidth &&
    Math.abs(a.y - b.y) < a.halfHeight + b.halfHeight
  )
}

/**
 * Whether a point lies inside a box grown by a margin on every side.
 * @param box The box.
 * @param point The point.
 * @param margin How much to grow the box.
 */
export function holds(
  box: MapBox,
  point: { x: number; y: number },
  margin = 0
): boolean {
  return (
    Math.abs(point.x - box.x) < box.halfWidth + margin &&
    Math.abs(point.y - box.y) < box.halfHeight + margin
  )
}

/**
 * How far a point is from the edge of a box, or 0 inside it.
 * @param box The box.
 * @param point The point.
 */
export function boxDistance(box: MapBox, point: MapPoint): number {
  return Math.hypot(
    Math.max(0, Math.abs(point.x - box.x) - box.halfWidth),
    Math.max(0, Math.abs(point.y - box.y) - box.halfHeight)
  )
}
