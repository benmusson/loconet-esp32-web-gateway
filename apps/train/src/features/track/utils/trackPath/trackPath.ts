/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  DEFAULT_TRACK,
  type TrackPiece,
  type VillageTrack,
} from '@loconet-web-gateway/api'
import {
  distance,
  type MapPoint,
  oppositeHeading,
} from '../../../../utils/geometry'
import { closingPiece } from '../chainPath'
import piecePath from '../piecePath'
import segmentPoints from '../segmentPoints'
import trackLoop, { GAP, type LoopRun } from '../trackLoop'
import type { TrackPose } from '../trackPose'

/** The loop laid out piece by piece: points all the way round, and where each joint falls among them. */
export interface TrackPath {
  points: MapPoint[]
  joints: number[]
}

const turned = (pose: TrackPose): TrackPose => ({
  ...pose,
  heading: oppositeHeading(pose.heading),
})

function entry(pieces: readonly TrackPiece[], run: LoopRun): TrackPose {
  const { start, end } = piecePath(pieces[run.piece])
  return run.reversed ? turned(end) : start
}

function exit(pieces: readonly TrackPiece[], run: LoopRun): TrackPose {
  const { start, end } = piecePath(pieces[run.piece])
  return run.reversed ? turned(start) : end
}

function runPoints(
  pieces: readonly TrackPiece[],
  runs: readonly LoopRun[],
  index: number
): MapPoint[] {
  const run = runs[index]
  if (run.piece !== GAP) {
    const { points } = piecePath(pieces[run.piece])
    const along = run.reversed ? [...points].reverse() : points
    return along.slice(0, -1)
  }
  const from = exit(pieces, runs[(index - 1 + runs.length) % runs.length])
  const to = entry(pieces, runs[(index + 1) % runs.length])
  const gap = distance(from, to)
  return segmentPoints(from, closingPiece(to, gap)).points
}

/**
 * The gap in the loop as a flex piece from where its pieces stop to where they go on, or null when they close it.
 * @param pieces The pieces.
 * @param runs The loop, as trackLoop finds it.
 */
export function gapPoints(
  pieces: readonly TrackPiece[],
  runs: readonly LoopRun[]
): MapPoint[] | null {
  const index = runs.findIndex(({ piece }) => piece === GAP)
  if (index < 0 || runs.length < 2) return null
  const next = runs[(index + 1) % runs.length]
  return [...runPoints(pieces, runs, index), entry(pieces, next)]
}

/**
 * Lay the loop the train runs on: the pieces of the loop in the order it passes them, a flex piece across any gap.
 * With no pieces at all, the default loop.
 * @param track The track.
 */
export default function trackPath(track: VillageTrack): TrackPath {
  const pieces = track.pieces.length > 0 ? track.pieces : DEFAULT_TRACK.pieces
  const { runs } = trackLoop(pieces)
  const points: MapPoint[] = []
  const joints: number[] = []
  runs.forEach((_, index) => {
    joints.push(points.length)
    points.push(...runPoints(pieces, runs, index))
  })
  return { points, joints }
}
