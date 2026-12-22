/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../village/utils/villagePlan'

/** A cubic Bézier curve: where it starts, its two handles and where it ends. */
export type Bezier = [MapPoint, MapPoint, MapPoint, MapPoint]

/**
 * A point part of the way along a cubic Bézier curve.
 * @param curve The curve.
 * @param t 0 at its start to 1 at its end.
 */
export default function bezierPoint([a, b, c, d]: Bezier, t: number): MapPoint {
  const u = 1 - t
  const wa = u * u * u
  const wb = 3 * u * u * t
  const wc = 3 * u * t * t
  const wd = t * t * t
  return {
    x: wa * a.x + wb * b.x + wc * c.x + wd * d.x,
    y: wa * a.y + wb * b.y + wc * c.y + wd * d.y,
  }
}
