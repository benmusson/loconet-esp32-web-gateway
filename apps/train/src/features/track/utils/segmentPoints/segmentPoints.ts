/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import bezierPoint, { type Bezier } from '../bezierPoint'
import { pointAlong, type TrackPose } from '../trackPose'

/** A piece of track laid from a pose: points along it from its start, and the pose where it ends. */
export interface LaidSegment {
  points: MapPoint[]
  end: TrackPose
}

const STEP = 1.5
const FEWEST = 4

const steps = (length: number) => Math.max(FEWEST, Math.ceil(length / STEP))

const along = (count: number) =>
  Array.from({ length: count }, (_, step) => step / count)

function straight(pose: TrackPose, length: number): LaidSegment {
  return {
    points: along(steps(length)).map((t) =>
      pointAlong(pose, pose.heading, length * t)
    ),
    end: { ...pointAlong(pose, pose.heading, length), heading: pose.heading },
  }
}

function curve(pose: TrackPose, radius: number, turn: number): LaidSegment {
  const side = Math.sign(turn) || 1
  const centre = pointAlong(pose, pose.heading - 90 * side, radius)
  const at = (t: number) => {
    const heading = pose.heading - turn * t
    return { ...pointAlong(centre, heading + 90 * side, radius), heading }
  }
  const length = (Math.abs(turn) * Math.PI * radius) / 180
  const end = at(1)
  return {
    points: along(steps(length)).map(at),
    end: { ...end, heading: (end.heading + 360) % 360 },
  }
}

/**
 * The curve of a flex piece from a pose to where it ends, with its handles along the way the track runs at each end.
 * @param pose Where it starts.
 * @param segment The flex piece.
 */
export function flexCurve(pose: TrackPose, segment: TrackSegment): Bezier {
  const end = { x: segment.x, y: segment.y }
  return [
    pose,
    pointAlong(pose, pose.heading, segment.start_handle),
    pointAlong(end, segment.heading, -segment.end_handle),
    end,
  ]
}

function flex(pose: TrackPose, segment: TrackSegment): LaidSegment {
  const curve = flexCurve(pose, segment)
  const [a, b, c, d] = curve
  const rough =
    Math.hypot(b.x - a.x, b.y - a.y) +
    Math.hypot(c.x - b.x, c.y - b.y) +
    Math.hypot(d.x - c.x, d.y - c.y)
  return {
    points: along(steps(rough)).map((t) => bezierPoint(curve, t)),
    end: { x: segment.x, y: segment.y, heading: segment.heading },
  }
}

/**
 * Lay one piece of track from where the one before it ended.
 * @param pose Where it starts and which way the track runs there.
 * @param segment The piece.
 */
export default function segmentPoints(
  pose: TrackPose,
  segment: TrackSegment
): LaidSegment {
  if (segment.kind === 'straight') return straight(pose, segment.length)
  if (segment.kind === 'curve') return curve(pose, segment.radius, segment.turn)
  return flex(pose, segment)
}
