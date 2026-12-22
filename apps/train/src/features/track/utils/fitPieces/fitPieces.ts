/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'

import type { MapPoint } from '../../../village/utils/villagePlan'
import closePieces from '../closePieces'
import loopArea from '../loopArea'
import piecesOnGround from '../piecesOnGround'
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
import { headingBetween } from '../trackPose'

const SHORTEST_LOOP = 300
const SMALLEST_AREA = 4_000
const SHRINK = 0.85
const SHRINKS = 6
const RADIANS = Math.PI / 180
const WIDEST = TRACK_RADII[TRACK_RADII.length - 1]
const SPLIT_ABOVE = 1.25 * WIDEST

interface Piece {
  start: MapPoint
  heading: number
  segment: TrackSegment
}

const snap = (value: number, unit: number) => Math.round(value / unit) * unit

function runPieces(run: StrokeRun, turn: number, heading: number): Piece[] {
  if (turn === 0) {
    const length = Math.max(STRAIGHT_UNIT, snap(run.length, STRAIGHT_UNIT))
    return [{ ...run, heading, segment: straightPiece(length) }]
  }
  const angle = Math.abs(turn * RADIANS)
  const wanted = run.length / angle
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
    return snap(headingBetween(run.start, end), TURN_STEP)
  }
  return runs.map((run, index) => {
    if (run.kind === 'straight') return along(index)
    const before = (index - 1 + count) % count
    if (runs[before].kind === 'straight') return along(before)
    return snap(run.heading, TURN_STEP)
  })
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
    for (const piece of runPieces(run, turn, heading)) {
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

function variants(track: VillageTrack): VillageTrack[] {
  const swap = (index: number, segment: TrackSegment) => ({
    ...track,
    segments: track.segments.map((each, at) => (at === index ? segment : each)),
  })
  return track.segments.flatMap((segment, index) => {
    if (segment.kind !== 'curve') return []
    const radii = [-1, 1].map((step) => swap(index, tighter(segment, step)))
    const half = Math.trunc(segment.turn / TURN_STEP / 2) * TURN_STEP
    if (half === 0) return radii
    const split = {
      ...track,
      segments: [
        ...track.segments.slice(0, index),
        { ...segment, turn: half },
        straightPiece(STRAIGHT_UNIT),
        { ...segment, turn: segment.turn - half },
        ...track.segments.slice(index + 1),
      ],
    }
    return [...radii, split]
  })
}

function closed(track: VillageTrack): VillageTrack | null {
  return (
    closePieces(track) ?? variants(track).map(closePieces).find(Boolean) ?? null
  )
}

function grounded(track: VillageTrack): VillageTrack | null {
  let current: VillageTrack | null = track
  for (let shrink = 0; current && shrink < SHRINKS; shrink++) {
    const onGround = piecesOnGround(current)
    if (onGround) return onGround
    current = closed({
      ...current,
      segments: current.segments.map((segment) =>
        segment.kind === 'straight'
          ? {
              ...segment,
              length: Math.max(STRAIGHT_UNIT, snap(segment.length * SHRINK, 1)),
            }
          : tighter(segment, -1)
      ),
    })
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
 * runs and turning runs, S-bends included; each turning run becomes a curve of one of a few radii turning a whole
 * number of steps, two of the widest with a straight between where the drawing turns wider still, the turns adding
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
  const runs = strokeRuns(stroke)
  if (!runs.some(({ kind }) => kind !== 'straight'))
    return roundedRectangle(stroke)
  const track = closed(assembled(pieces(runs)))
  return (track && grounded(centred(track, stroke))) ?? roundedRectangle(stroke)
}
