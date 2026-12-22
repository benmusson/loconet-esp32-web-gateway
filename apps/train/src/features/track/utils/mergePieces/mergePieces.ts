/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'

import segmentPoints from '../segmentPoints'
import type { TrackPose } from '../trackPose'

const FULL_TURN = 360

function joined(a: TrackSegment, b: TrackSegment): TrackSegment | null {
  if (a.kind === 'straight' && b.kind === 'straight') {
    return { ...a, length: a.length + b.length }
  }
  const curves = a.kind === 'curve' && b.kind === 'curve'
  const alike =
    curves && a.radius === b.radius && Math.sign(a.turn) === Math.sign(b.turn)
  const turn = a.turn + b.turn
  return alike && Math.abs(turn) < FULL_TURN ? { ...a, turn } : null
}

function lastStart(track: VillageTrack): TrackPose {
  return track.segments
    .slice(0, -1)
    .reduce<TrackPose>(
      (pose, segment) => segmentPoints(pose, segment).end,
      track.start
    )
}

/**
 * A loop of pieces with each run of straights joined into one straight, and each run of curves of one radius turning
 * the same way into one curve, round the join at the start too. The loop keeps its shape.
 * @param track The loop of pieces.
 */
export default function mergePieces(track: VillageTrack): VillageTrack {
  const segments: TrackSegment[] = []
  for (const segment of track.segments) {
    const last = segments.at(-1)
    const merged = last && joined(last, segment)
    if (merged) segments[segments.length - 1] = merged
    else segments.push(segment)
  }
  const merged: VillageTrack = { ...track, segments }
  const wrap =
    segments.length > 2 && joined(segments[segments.length - 1], segments[0])
  if (!wrap) return merged
  const start = lastStart(merged)
  return {
    ...track,
    start: {
      x: Math.round(start.x),
      y: Math.round(start.y),
      heading: ((Math.round(start.heading) % 360) + 360) % 360,
    },
    segments: [wrap, ...segments.slice(1, -1)],
  }
}
