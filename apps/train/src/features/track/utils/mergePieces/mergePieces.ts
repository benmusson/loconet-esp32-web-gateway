/* SPDX-License-Identifier: GPL-3.0-or-later */

import { wholeHeading } from '../placedPiece'
import segmentPoints from '../segmentPoints'
import type { ChainSegment, TrackChain } from '../trackChain'
import type { TrackPose } from '../trackPose'

const FULL_TURN = 360

function joined(a: ChainSegment, b: ChainSegment): ChainSegment | null {
  if (a.kind === 'straight' && b.kind === 'straight') {
    return { ...a, length: a.length + b.length }
  }
  const curves = a.kind === 'curve' && b.kind === 'curve'
  const alike =
    curves && a.radius === b.radius && Math.sign(a.turn) === Math.sign(b.turn)
  const turn = a.turn + b.turn
  return alike && Math.abs(turn) < FULL_TURN ? { ...a, turn } : null
}

function lastStart(track: TrackChain): TrackPose {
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
export default function mergePieces(track: TrackChain): TrackChain {
  const segments: ChainSegment[] = []
  for (const segment of track.segments) {
    const last = segments.at(-1)
    const merged = last && joined(last, segment)
    if (merged) segments[segments.length - 1] = merged
    else segments.push(segment)
  }
  const merged: TrackChain = { ...track, segments }
  const wrap =
    segments.length > 2 && joined(segments[segments.length - 1], segments[0])
  if (!wrap) return merged
  const start = lastStart(merged)
  return {
    ...track,
    start: {
      x: Math.round(start.x),
      y: Math.round(start.y),
      heading: wholeHeading(start.heading),
    },
    segments: [wrap, ...segments.slice(1, -1)],
  }
}
