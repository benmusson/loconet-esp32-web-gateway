/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'

import closePieces from '../closePieces'
import mergePieces from '../mergePieces'
import piecesOnGround from '../piecesOnGround'
import segmentPoints from '../segmentPoints'
import {
  CURVE_RADIUS,
  curvePiece,
  STRAIGHT_UNIT,
  straightPiece,
  TRACK_RADII,
  TURN_STEP,
} from '../trackPieces'
import type { TrackPose } from '../trackPose'

/** What can be done to one piece of a loop of pieces. */
export type PieceChange =
  | 'longer'
  | 'shorter'
  | 'wider'
  | 'tighter'
  | 'more'
  | 'less'
  | 'remove'
  | 'addStraight'
  | 'addLeft'
  | 'addRight'

const replaced = (
  segments: readonly TrackSegment[],
  changes: ReadonlyMap<number, TrackSegment | null>
): TrackSegment[] =>
  segments.flatMap((segment, index) => {
    if (!changes.has(index)) return [segment]
    const change = changes.get(index)
    return change ? [change] : []
  })

function middles(track: VillageTrack): number[] {
  let pose: TrackPose = track.start
  return track.segments.map((segment) => {
    const middle = pose.heading - segment.turn / 2
    pose = segmentPoints(pose, segment).end
    return middle
  })
}

function opposite(track: VillageTrack, index: number): number | null {
  const headings = middles(track)
  const sign = Math.sign(track.segments[index].turn)
  const apart = (other: number) =>
    Math.abs(((((headings[other] - headings[index]) % 360) + 540) % 360) - 180)
  const others = track.segments.flatMap((segment, at) =>
    at !== index && segment.kind === 'curve' && Math.sign(segment.turn) === sign
      ? [at]
      : []
  )
  if (others.length === 0) return null
  return others.reduce((best, other) =>
    apart(other) > apart(best) ? other : best
  )
}

function retune(track: VillageTrack, index: number, steps: number) {
  const segment = track.segments[index]
  const sign = Math.sign(segment.turn)
  const turn = segment.turn + sign * steps * TURN_STEP
  if (Math.sign(turn) !== sign) return null
  const other = opposite(track, index)
  if (other === null) return null
  const balance = track.segments[other]
  const back = balance.turn - sign * steps * TURN_STEP
  if (Math.sign(back) !== sign) return null
  return replaced(
    track.segments,
    new Map([
      [index, { ...segment, turn }],
      [other, { ...balance, turn: back }],
    ])
  )
}

function removed(track: VillageTrack, index: number) {
  const segment = track.segments[index]
  if (segment.kind === 'straight')
    return replaced(track.segments, new Map([[index, null]]))
  const other = opposite(track, index)
  if (other === null) return null
  const balance = track.segments[other]
  return replaced(
    track.segments,
    new Map([
      [index, null],
      [other, { ...balance, turn: balance.turn + segment.turn }],
    ])
  )
}

function resized(
  segment: TrackSegment,
  change: PieceChange
): TrackSegment | null {
  if (segment.kind === 'straight') {
    if (change !== 'longer' && change !== 'shorter') return null
    const length =
      segment.length + (change === 'longer' ? STRAIGHT_UNIT : -STRAIGHT_UNIT)
    return length >= STRAIGHT_UNIT ? { ...segment, length } : null
  }
  if (change !== 'wider' && change !== 'tighter') return null
  const radius =
    TRACK_RADII[
      TRACK_RADII.indexOf(segment.radius) + (change === 'wider' ? 1 : -1)
    ]
  return radius === undefined ? null : { ...segment, radius }
}

function addedCurve(track: VillageTrack, index: number, turn: number) {
  const selected = track.segments[index]
  const radius = selected.kind === 'curve' ? selected.radius : CURVE_RADIUS
  const segments = [
    ...track.segments.slice(0, index + 1),
    curvePiece(radius, turn),
    ...track.segments.slice(index + 1),
  ]
  const other = opposite({ ...track, segments }, index + 1)
  if (other === null) return null
  const balance = segments[other]
  const back = balance.turn - turn
  return replaced(
    segments,
    new Map([[other, back === 0 ? null : { ...balance, turn: back }]])
  )
}

function added(track: VillageTrack, index: number, change: PieceChange) {
  if (change === 'addStraight') {
    return [
      ...track.segments.slice(0, index + 1),
      straightPiece(STRAIGHT_UNIT),
      ...track.segments.slice(index + 1),
    ]
  }
  return addedCurve(track, index, change === 'addLeft' ? TURN_STEP : -TURN_STEP)
}

function changed(track: VillageTrack, index: number, change: PieceChange) {
  if (change.startsWith('add')) return added(track, index, change)
  if (change === 'remove') return removed(track, index)
  if (change === 'more' || change === 'less') {
    return track.segments[index].kind === 'curve'
      ? retune(track, index, change === 'more' ? 1 : -1)
      : null
  }
  const segment = resized(track.segments[index], change)
  return segment ? replaced(track.segments, new Map([[index, segment]])) : null
}

/**
 * A loop of pieces with one piece changed, closed again: a straight longer or shorter by one unit, a curve wider or
 * tighter by one radius or turning one step more or less, with the most nearly opposite curve turning the other way
 * to keep one whole turn round, or the piece taken out, its turn given to that opposite curve; or a new piece added
 * after it: a one-unit straight, or a one-step curve of its radius, or the usual one after a straight, taking its
 * turn from the most nearly opposite curve turning the same way. The other straights
 * then lengthen or shorten to close the loop, neighbouring pieces that can be one piece are joined, and it moves back
 * onto the ground if it must. Null when the change
 * can't be made or the loop can't close after it.
 * @param track The loop of pieces.
 * @param index The piece.
 * @param change What to do to it.
 */
export default function editPiece(
  track: VillageTrack,
  index: number,
  change: PieceChange
): VillageTrack | null {
  const segments = changed(track, index, change)
  if (!segments || segments.length < 2) return null
  const keep =
    change === 'longer' || change === 'shorter'
      ? index
      : change === 'addStraight'
        ? index + 1
        : null
  const closed = closePieces({ ...track, segments }, keep)
  return closed && piecesOnGround(mergePieces(closed))
}
