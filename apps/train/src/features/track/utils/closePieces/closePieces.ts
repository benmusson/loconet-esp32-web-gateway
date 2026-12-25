/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  distance,
  headingVector,
  type MapPoint,
} from '../../../../utils/geometry'
import segmentPoints from '../segmentPoints'
import type { ChainSegment, TrackChain } from '../trackChain'
import { STRAIGHT_UNIT } from '../trackPieces'
import type { TrackPose } from '../trackPose'

/** How far the end of the pieces may stay from the start for the loop to count as closed, in map units. */
export const CLOSED_WITHIN = 0.5

const FULL_TURN = 360
const SINGULAR = 1e-6
const NUDGES = 200

interface Run {
  index: number
  direction: MapPoint
}

function walk(track: TrackChain): { end: TrackPose; runs: Run[] } {
  let pose: TrackPose = track.start
  const runs: Run[] = []
  track.segments.forEach((segment, index) => {
    if (segment.kind === 'straight') {
      runs.push({ index, direction: headingVector(pose.heading) })
    }
    pose = segmentPoints(pose, segment).end
  })
  return { end: pose, runs }
}

function gapOf(track: TrackChain): MapPoint {
  const { end } = walk(track)
  return { x: track.start.x - end.x, y: track.start.y - end.y }
}

function spread(runs: readonly Run[], gap: MapPoint): number[] | null {
  let xx = 0
  let xy = 0
  let yy = 0
  for (const { direction } of runs) {
    xx += direction.x * direction.x
    xy += direction.x * direction.y
    yy += direction.y * direction.y
  }
  const det = xx * yy - xy * xy
  if (Math.abs(det) >= SINGULAR) {
    const a = (yy * gap.x - xy * gap.y) / det
    const b = (xx * gap.y - xy * gap.x) / det
    return runs.map(({ direction }) => direction.x * a + direction.y * b)
  }
  const trace = xx + yy
  if (trace < SINGULAR) return null
  const line = runs[0].direction
  const along = (gap.x * line.x + gap.y * line.y) / trace
  return runs.map(
    ({ direction }) => (direction.x * line.x + direction.y * line.y) * along
  )
}

function withLengths(
  track: TrackChain,
  lengths: ReadonlyMap<number, number>
): TrackChain {
  return {
    ...track,
    segments: track.segments.map((segment, index): ChainSegment => {
      const length = lengths.get(index)
      return length === undefined ? segment : { ...segment, length }
    }),
  }
}

function settle(
  track: TrackChain,
  runs: readonly Run[],
  fixed: number | null
): TrackChain | null {
  const lengths = new Map(
    runs.map(({ index }) => [index, track.segments[index].length])
  )
  let free = runs.filter(({ index }) => index !== fixed)
  for (;;) {
    const gap = gapOf(withLengths(track, lengths))
    const deltas = spread(free, gap)
    if (!deltas) return null
    const short = free.findIndex(
      ({ index }, at) =>
        (lengths.get(index) as number) + deltas[at] < STRAIGHT_UNIT
    )
    if (short < 0) {
      free.forEach(({ index }, at) => {
        lengths.set(index, (lengths.get(index) as number) + deltas[at])
      })
      return withLengths(track, lengths)
    }
    lengths.set(free[short].index, STRAIGHT_UNIT)
    free = free.filter((_, at) => at !== short)
  }
}

const ORIGIN: MapPoint = { x: 0, y: 0 }

const size = (point: MapPoint) => distance(ORIGIN, point)

function rounded(track: TrackChain, fixed: number | null): TrackChain {
  let best: TrackChain = {
    ...track,
    segments: track.segments.map((segment) =>
      segment.kind === 'straight'
        ? { ...segment, length: Math.round(segment.length) }
        : segment
    ),
  }
  for (let nudge = 0; nudge < NUDGES; nudge++) {
    const now = size(gapOf(best))
    if (now <= CLOSED_WITHIN) return best
    const tries = best.segments.flatMap((segment, index) =>
      segment.kind !== 'straight' || index === fixed
        ? []
        : [-1, 1]
            .map((step) => segment.length + step)
            .filter((length) => length >= STRAIGHT_UNIT)
            .map((length) => withLengths(best, new Map([[index, length]])))
    )
    const better = tries
      .map((each) => ({ each, gap: size(gapOf(each)) }))
      .reduce<{ each: TrackChain; gap: number } | null>(
        (found, each) => (each.gap < (found?.gap ?? now) ? each : found),
        null
      )
    if (!better) return best
    best = better.each
  }
  return best
}

/**
 * The loop's pieces closed: the curves must turn a whole way round, and the straights, which point different ways,
 * are lengthened or shortened as little as possible between them so the last piece ends where the first begins,
 * none shorter than one straight unit, then trimmed to whole map units. Null when they can't close that way, such as
 * when every straight points along one line and the ends are not level.
 * @param track The loop, made of straights and curves.
 * @param fixed A straight to leave as it is, such as one just made longer.
 */
export default function closePieces(
  track: TrackChain,
  fixed: number | null = null
): TrackChain | null {
  const turning = track.segments.reduce(
    (sum, segment) => sum + (segment.kind === 'curve' ? segment.turn : 0),
    0
  )
  if (Math.abs(turning) !== FULL_TURN) return null
  const { runs } = walk(track)
  const settled = runs.length === 0 ? track : settle(track, runs, fixed)
  if (!settled) return null
  const closed = rounded(settled, fixed)
  return size(gapOf(closed)) <= CLOSED_WITHIN ? closed : null
}
