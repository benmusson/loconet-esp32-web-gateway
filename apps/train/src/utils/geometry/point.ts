/* SPDX-License-Identifier: GPL-3.0-or-later */
/** A spot on the plan, in drawing units from its top left. */
export interface MapPoint {
  x: number
  y: number
}

/**
 * How far apart two points are.
 * @param a One point.
 * @param b The other.
 */
export function distance(a: MapPoint, b: MapPoint): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

/**
 * The point a share of the way from one point to another.
 * @param a Where it starts, at share 0.
 * @param b Where it ends, at share 1.
 * @param share How far along, usually from 0 to 1.
 */
export function lerp(a: MapPoint, b: MapPoint, share: number): MapPoint {
  return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share }
}

/**
 * How long an open line is, from its first point to its last.
 * @param points The line's points, in order.
 */
export function pathLength(points: readonly MapPoint[]): number {
  return points.reduce(
    (sum, point, index) =>
      index === 0 ? 0 : sum + distance(points[index - 1], point),
    0
  )
}
