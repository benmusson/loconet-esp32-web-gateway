/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../village/utils/villagePlan'
import loopThrough from '../loopThrough'
import type { TrackJoint } from '../trackJoints'

const SAMPLES = 240
const SMOOTH_REACH = 6
const SMOOTH_PASSES = 2
const JOINT_SPACING = 130
const FEWEST_JOINTS = 6
const MOST_JOINTS = 14
const SHORTEST_LOOP = 300
const SMALLEST_AREA = 4_000

function lengthsRound(points: readonly MapPoint[]): number[] {
  const lengths = [0]
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length]
    lengths.push(
      lengths[index] + Math.hypot(next.x - point.x, next.y - point.y)
    )
  })
  return lengths
}

function evenly(points: readonly MapPoint[], count: number): MapPoint[] {
  const lengths = lengthsRound(points)
  const total = lengths[points.length]
  let segment = 0
  return Array.from({ length: count }, (_, index) => {
    const distance = (index / count) * total
    while (lengths[segment + 1] < distance) segment++
    const a = points[segment]
    const b = points[(segment + 1) % points.length]
    const span = lengths[segment + 1] - lengths[segment] || 1
    const share = (distance - lengths[segment]) / span
    return { x: a.x + (b.x - a.x) * share, y: a.y + (b.y - a.y) * share }
  })
}

function smooth(points: readonly MapPoint[]): MapPoint[] {
  const count = points.length
  const width = SMOOTH_REACH * 2 + 1
  return points.map((_, index) => {
    let x = 0
    let y = 0
    for (let step = -SMOOTH_REACH; step <= SMOOTH_REACH; step++) {
      const point = points[(index + step + count) % count]
      x += point.x
      y += point.y
    }
    return { x: x / width, y: y / width }
  })
}

/**
 * The area a closed line encloses, positive when it runs clockwise on the map.
 * @param points The line's points, in order.
 */
export function loopArea(points: readonly MapPoint[]): number {
  return (
    points.reduce((sum, point, index) => {
      const next = points[(index + 1) % points.length]
      return sum + point.x * next.y - next.x * point.y
    }, 0) / 2
  )
}

/**
 * A smooth loop fitted to a rough one drawn with a finger: the line closed, smoothed and given a modest number of
 * evenly spaced joints, more for a longer loop. Null when the line is too short or too thin to be a loop.
 * @param stroke The points the finger passed, in map units.
 */
export default function fitStroke(
  stroke: readonly MapPoint[]
): TrackJoint[] | null {
  if (stroke.length < 3) return null
  const total = lengthsRound(stroke)[stroke.length]
  if (total < SHORTEST_LOOP || Math.abs(loopArea(stroke)) < SMALLEST_AREA) {
    return null
  }
  let line = evenly(stroke, SAMPLES)
  for (let pass = 0; pass < SMOOTH_PASSES; pass++) line = smooth(line)
  const count = Math.min(
    MOST_JOINTS,
    Math.max(FEWEST_JOINTS, Math.round(total / JOINT_SPACING))
  )
  return loopThrough(evenly(line, count))
}
