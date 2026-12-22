/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'

import {
  HORIZON,
  type MapPoint,
  PLAN_HEIGHT,
  PLAN_WIDTH,
} from '../../../village/utils/villagePlan'
import closePieces from '../closePieces'
import { GROUND_MARGIN } from '../keepOnGround'
import loopArea from '../loopArea'
import mergePieces from '../mergePieces'
import mergeTurns from '../mergeTurns'
import piecesOnGround, { PIECE_SIDE_MARGIN } from '../piecesOnGround'
import { lengthsRound } from '../resampleLoop'
import strokeRuns, { type StrokeRun } from '../strokeRuns'
import trackPath from '../trackPath'
import {
  curvePiece,
  nearestRadius,
  STRAIGHT_UNIT,
  straightPiece,
  TRACK_RADII,
  TURN_STEP,
} from '../trackPieces'
import { headingBetween, headingVector } from '../trackPose'

const SHORTEST_LOOP = 300
const SMALLEST_AREA = 4_000
const SHRINK = 0.85
const SHRINKS = 10
const GROUND = {
  width: PLAN_WIDTH - 2 * PIECE_SIDE_MARGIN,
  height: PLAN_HEIGHT - HORIZON - 2 * GROUND_MARGIN,
}
const RADIANS = Math.PI / 180
const RIGHT_ANGLE = 90
const HALF_TURN = 180
const AXIS_SNAP = 12
const WIDEST = TRACK_RADII[TRACK_RADII.length - 1]
const SPLIT_ABOVE = 1.25 * WIDEST

interface Piece {
  start: MapPoint
  heading: number
  segment: TrackSegment
}

const snap = (value: number, unit: number) => Math.round(value / unit) * unit

function runPieces(
  run: StrokeRun,
  turn: number,
  heading: number,
  radius?: number
): Piece[] {
  if (turn === 0) {
    const length = Math.max(STRAIGHT_UNIT, snap(run.length, STRAIGHT_UNIT))
    return [{ ...run, heading, segment: straightPiece(length) }]
  }
  const angle = Math.abs(turn * RADIANS)
  const wanted = radius ?? run.length / angle
  const half = Math.trunc(turn / TURN_STEP / 2) * TURN_STEP
  if (wanted <= SPLIT_ABOVE || half === 0) {
    return [
      { ...run, heading, segment: curvePiece(nearestRadius(wanted), turn) },
    ]
  }
  const across = 2 * (wanted - WIDEST) * Math.sin(angle / 2)
  return [
    { ...run, heading, segment: curvePiece(WIDEST, half) },
    {
      ...run,
      heading: heading - half,
      segment: straightPiece(
        Math.max(STRAIGHT_UNIT, snap(across, STRAIGHT_UNIT))
      ),
    },
    { ...run, heading, segment: curvePiece(WIDEST, turn - half) },
  ]
}

function boundaries(runs: readonly StrokeRun[]): number[] {
  const count = runs.length
  const along = (index: number) => {
    const run = runs[index]
    const end = runs[(index + 1) % count].start
    return snapHeading(headingBetween(run.start, end))
  }
  return runs.map((run, index) => {
    if (run.kind === 'straight') return along(index)
    const before = (index - 1 + count) % count
    if (runs[before].kind === 'straight') return along(before)
    return snapHeading(run.heading)
  })
}

function snapHeading(heading: number): number {
  const axis = snap(heading, RIGHT_ANGLE)
  return Math.abs(axis - heading) <= AXIS_SNAP ? axis : snap(heading, TURN_STEP)
}

function endLoopRadius(
  runs: readonly StrokeRun[],
  headings: readonly number[],
  index: number,
  turn: number
): number | undefined {
  const count = runs.length
  const before = (index - 1 + count) % count
  const after = (index + 1) % count
  const ends =
    runs[before].kind === 'straight' && runs[after].kind === 'straight'
  if (!ends || Math.abs(turn) !== HALF_TURN) return undefined
  const along = headingVector(headings[before])
  const from = runs[before].start
  const to = runs[after].start
  const spacing = Math.abs(
    along.x * (to.y - from.y) - along.y * (to.x - from.x)
  )
  return spacing / 2
}

function nearestTurn(from: number, to: number, wanted: number): number {
  const turn = (((to - from) % 360) + 360) % 360
  return [turn - 720, turn - 360, turn, turn + 360].reduce((best, each) =>
    Math.abs(each - wanted) < Math.abs(best - wanted) ? each : best
  )
}

function pieces(runs: readonly StrokeRun[]): Piece[] {
  const headings = boundaries(runs)
  const found: Piece[] = []
  runs.forEach((run, index) => {
    const heading = headings[index]
    const next = headings[(index + 1) % runs.length]
    const turn =
      run.kind === 'straight' ? 0 : -nearestTurn(heading, next, -run.turn)
    const radius = endLoopRadius(runs, headings, index, turn)
    for (const piece of runPieces(run, turn, heading, radius)) {
      const last = found.at(-1)
      if (
        last?.segment.kind === 'straight' &&
        piece.segment.kind === 'straight'
      ) {
        last.segment = {
          ...last.segment,
          length: last.segment.length + piece.segment.length,
        }
      } else {
        found.push(piece)
      }
    }
  })
  return found
}

function centred(
  track: VillageTrack,
  stroke: readonly MapPoint[]
): VillageTrack {
  const middle = (values: number[]) =>
    (Math.min(...values) + Math.max(...values)) / 2
  const { points } = trackPath(track)
  const dx = middle(stroke.map(({ x }) => x)) - middle(points.map(({ x }) => x))
  const dy = middle(stroke.map(({ y }) => y)) - middle(points.map(({ y }) => y))
  return {
    ...track,
    start: {
      ...track.start,
      x: Math.round(track.start.x + dx),
      y: Math.round(track.start.y + dy),
    },
  }
}

function assembled(found: readonly Piece[]): VillageTrack {
  const straights = found.filter(({ segment }) => segment.kind === 'straight')
  const first = straights.length
    ? found.indexOf(
        straights.reduce((best, each) =>
          each.segment.length > best.segment.length ? each : best
        )
      )
    : 0
  const ordered = [...found.slice(first), ...found.slice(0, first)]
  const lead = ordered[0]
  return {
    start: {
      x: Math.round(lead.start.x),
      y: Math.round(lead.start.y),
      heading: ((snap(lead.heading, TURN_STEP) % 360) + 360) % 360,
    },
    segments: ordered.map(({ segment }) => segment),
    zones: [],
  }
}

function tighter(segment: TrackSegment, steps: number): TrackSegment {
  if (segment.kind !== 'curve') return segment
  const index = TRACK_RADII.indexOf(segment.radius) + steps
  const radius =
    TRACK_RADII[Math.min(TRACK_RADII.length - 1, Math.max(0, index))]
  return { ...segment, radius }
}

function swapped(
  track: VillageTrack,
  index: number,
  segment: TrackSegment
): VillageTrack {
  return {
    ...track,
    segments: track.segments.map((each, at) => (at === index ? segment : each)),
  }
}

function inserted(
  track: VillageTrack,
  index: number,
  segments: TrackSegment[]
): VillageTrack {
  return {
    ...track,
    segments: [
      ...track.segments.slice(0, index),
      ...segments,
      ...track.segments.slice(index + 1),
    ],
  }
}

function reverseStraights(track: VillageTrack): VillageTrack[] {
  const count = track.segments.length
  return track.segments.flatMap((segment, index) => {
    const next = track.segments[(index + 1) % count]
    const reverse =
      segment.kind === 'curve' &&
      next.kind === 'curve' &&
      Math.sign(segment.turn) !== Math.sign(next.turn)
    return reverse
      ? [inserted(track, index, [segment, straightPiece(STRAIGHT_UNIT)])]
      : []
  })
}

function radiusChanges(track: VillageTrack): VillageTrack[] {
  return track.segments.flatMap((segment, index) =>
    segment.kind === 'curve'
      ? [-1, 1].map((step) => swapped(track, index, tighter(segment, step)))
      : []
  )
}

function splits(track: VillageTrack): VillageTrack[] {
  return track.segments.flatMap((segment, index) => {
    const half = Math.trunc(segment.turn / TURN_STEP / 2) * TURN_STEP
    if (segment.kind !== 'curve' || half === 0) return []
    return [
      inserted(track, index, [
        { ...segment, turn: half },
        straightPiece(STRAIGHT_UNIT),
        { ...segment, turn: segment.turn - half },
      ]),
    ]
  })
}

function closed(track: VillageTrack): VillageTrack | null {
  const tries = [reverseStraights, radiusChanges, splits]
  for (const each of [[track], ...tries.map((make) => make(track))]) {
    const found = each.map((variant) => closePieces(variant)).find(Boolean)
    if (found) return found
  }
  return null
}

function overflow(track: VillageTrack): number {
  const { points } = trackPath(track)
  const span = (values: number[]) => Math.max(...values) - Math.min(...values)
  return (
    Math.max(0, span(points.map(({ x }) => x)) - GROUND.width) +
    Math.max(0, span(points.map(({ y }) => y)) - GROUND.height)
  )
}

function smaller(track: VillageTrack): VillageTrack | null {
  const shorter = {
    ...track,
    segments: track.segments.map((segment) =>
      segment.kind === 'straight'
        ? {
            ...segment,
            length: Math.max(STRAIGHT_UNIT, snap(segment.length * SHRINK, 1)),
          }
        : segment
    ),
  }
  const tighters = track.segments.flatMap((segment, index) =>
    segment.kind === 'curve' &&
    Math.abs(segment.turn) !== HALF_TURN &&
    segment.radius > TRACK_RADII[0]
      ? [swapped(track, index, tighter(segment, -1))]
      : []
  )
  const closedOnes = [...tighters, shorter]
    .map(
      (each) =>
        closePieces(each) ??
        reverseStraights(each)
          .map((variant) => closePieces(variant))
          .find(Boolean) ??
        null
    )
    .filter((each): each is VillageTrack => each !== null)
  if (closedOnes.length === 0) return null
  return closedOnes.reduce((best, each) =>
    overflow(each) < overflow(best) ? each : best
  )
}

function grounded(track: VillageTrack): VillageTrack | null {
  let current: VillageTrack | null = track
  for (let shrink = 0; current && shrink < SHRINKS; shrink++) {
    const onGround = piecesOnGround(current)
    if (onGround) return onGround
    current = smaller(current)
  }
  return null
}

function roundedRectangle(stroke: readonly MapPoint[]): VillageTrack | null {
  const xs = stroke.map(({ x }) => x)
  const ys = stroke.map(({ y }) => y)
  const radius = TRACK_RADII[1]
  const width = Math.max(
    STRAIGHT_UNIT,
    snap(Math.max(...xs) - Math.min(...xs) - 2 * radius, STRAIGHT_UNIT)
  )
  const height = Math.max(
    STRAIGHT_UNIT,
    snap(Math.max(...ys) - Math.min(...ys) - 2 * radius, STRAIGHT_UNIT)
  )
  const turn = loopArea(stroke) > 0 ? -90 : 90
  const corner = curvePiece(radius, turn)
  const left = turn < 0
  return grounded({
    start: {
      x: Math.round(Math.min(...xs) + radius),
      y: Math.round(left ? Math.min(...ys) : Math.max(...ys)),
      heading: 0,
    },
    segments: [
      straightPiece(width),
      corner,
      straightPiece(height),
      corner,
      straightPiece(width),
      corner,
      straightPiece(height),
      corner,
    ],
    zones: [],
  })
}

/**
 * Track pieces that build the loop a finger drew, as model railway track would: the drawing is split into straight
 * runs and turning runs, S-bends included, and turns the same way with only a short or slanting straight between
 * them become one. Runs nearly level or upright run exactly so, others in whole steps. Each turning run becomes a
 * curve of one of a few radii turning a whole number of steps, a half turn between two straights a half circle as
 * wide as they are apart, two of the widest with a straight between where the drawing turns wider still, the turns adding
 * up to exactly one way round; each straight run a straight; and the straights are
 * lengthened or shortened between them so the loop closes. Where that can't close, a curve tries the next radius or
 * gains a short straight in its middle; failing that, the loop is a rounded rectangle over the drawing. It is centred
 * on the drawing and kept on the ground, the straights shortening and the curves tightening if it is too big. Null when the line is too short
 * or too thin to be a loop.
 * @param stroke The points the finger passed, in map units.
 */
export default function fitPieces(
  stroke: readonly MapPoint[]
): VillageTrack | null {
  if (stroke.length < 3) return null
  const total = lengthsRound(stroke)[stroke.length]
  if (total < SHORTEST_LOOP || Math.abs(loopArea(stroke)) < SMALLEST_AREA)
    return null
  const runs = mergeTurns(strokeRuns(stroke))
  if (!runs.some(({ kind }) => kind !== 'straight'))
    return roundedRectangle(stroke)
  const track = closed(assembled(pieces(runs)))
  return (
    (track && grounded(mergePieces(centred(track, stroke)))) ??
    roundedRectangle(stroke)
  )
}
