/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../villagePlan'

export interface SmoothLoop {
  points: MapPoint[]
  length: number
  marks: number[]
}

const STEPS_PER_SPAN = 24

const mix = (a: MapPoint, b: MapPoint, from: number, to: number, t: number) =>
  from === to
    ? a
    : {
        x: ((to - t) * a.x + (t - from) * b.x) / (to - from),
        y: ((to - t) * a.y + (t - from) * b.y) / (to - from),
      }

const knot = (a: MapPoint, b: MapPoint) =>
  Math.max(1e-6, Math.hypot(b.x - a.x, b.y - a.y) ** 0.5)

function spanPoint([p0, p1, p2, p3]: MapPoint[], share: number): MapPoint {
  const t1 = knot(p0, p1)
  const t2 = t1 + knot(p1, p2)
  const t3 = t2 + knot(p2, p3)
  const t = t1 + (t2 - t1) * share
  const a1 = mix(p0, p1, 0, t1, t)
  const a2 = mix(p1, p2, t1, t2, t)
  const a3 = mix(p2, p3, t2, t3, t)
  return mix(mix(a1, a2, 0, t2, t), mix(a2, a3, t1, t3, t), t1, t2, t)
}

function densePolyline(waypoints: readonly MapPoint[]): MapPoint[] {
  const count = waypoints.length
  const at = (index: number) => waypoints[(index + count) % count]
  return Array.from({ length: count * STEPS_PER_SPAN }, (_, step) => {
    const span = Math.floor(step / STEPS_PER_SPAN)
    const quad = [at(span - 1), at(span), at(span + 1), at(span + 2)]
    return spanPoint(quad, (step % STEPS_PER_SPAN) / STEPS_PER_SPAN)
  })
}

function runningLengths(points: MapPoint[]): number[] {
  const lengths = [0]
  for (let index = 1; index <= points.length; index++) {
    const a = points[index - 1]
    const b = points[index % points.length]
    lengths.push(lengths[index - 1] + Math.hypot(b.x - a.x, b.y - a.y))
  }
  return lengths
}

/**
 * A smooth closed curve through waypoints (a centripetal Catmull-Rom spline, which never loops
 * or overshoots), as evenly spaced points from the first waypoint round to it again.
 * @param waypoints The points the curve passes through, in order.
 * @param count How many evenly spaced points to return.
 * @returns The points, the curve's length, and how far round each waypoint lies, from 0 to 1.
 */
export default function smoothLoop(
  waypoints: readonly MapPoint[],
  count: number
): SmoothLoop {
  const dense = densePolyline(waypoints)
  const lengths = runningLengths(dense)
  const length = lengths[dense.length]
  const points: MapPoint[] = []
  let segment = 0
  for (let index = 0; index < count; index++) {
    const distance = (index / count) * length
    while (lengths[segment + 1] < distance) segment++
    const a = dense[segment]
    const b = dense[(segment + 1) % dense.length]
    const share =
      (distance - lengths[segment]) /
      Math.max(1e-9, lengths[segment + 1] - lengths[segment])
    points.push({ x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share })
  }
  const marks = waypoints.map(
    (_, index) => lengths[index * STEPS_PER_SPAN] / length
  )
  return { points, length, marks }
}
