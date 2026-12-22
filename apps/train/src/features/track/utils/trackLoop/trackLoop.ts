/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackPiece } from '@loconet-web-gateway/api'

import pieceEnds, { endIndex, type PieceSide } from '../pieceEnds'
import piecePath from '../piecePath'
import trackJoins from '../trackJoins'

/** A piece as the train passes it going round, and whether it runs from its end to its start; -1 is the gap. */
export interface LoopRun {
  piece: number
  reversed: boolean
}

/**
 * The loop the train runs on, found among the pieces: the pieces in the order it passes them, a gap of -1 where the
 * loop doesn't meet, whether the pieces close it on their own, the pieces left out of it and the ends joined to
 * nothing.
 */
export interface TrackLoop {
  runs: LoopRun[]
  closed: boolean
  extras: number[]
  free: number[]
}

/** The gap the app closes with a flex piece where the loop's pieces don't meet. */
export const GAP = -1

interface Group {
  runs: LoopRun[]
  closed: boolean
  length: number
}

const other = (side: PieceSide): PieceSide => (side === 0 ? 1 : 0)

function walkBack(partners: readonly (number | null)[], piece: number) {
  let at = { piece, side: 0 as PieceSide }
  for (;;) {
    const partner = partners[endIndex(at.piece, at.side)]
    if (partner === null) return { start: at, closed: false }
    const next = {
      piece: Math.floor(partner / 2),
      side: other((partner % 2) as PieceSide),
    }
    if (next.piece === piece)
      return { start: { piece, side: 0 as PieceSide }, closed: true }
    at = next
  }
}

function walk(
  partners: readonly (number | null)[],
  piece: number
): Omit<Group, 'length'> {
  const { start, closed } = walkBack(partners, piece)
  const runs: LoopRun[] = []
  let at = start
  for (;;) {
    runs.push({ piece: at.piece, reversed: at.side === 1 })
    const partner = partners[endIndex(at.piece, other(at.side))]
    if (partner === null) return { runs, closed: false }
    const next = {
      piece: Math.floor(partner / 2),
      side: (partner % 2) as PieceSide,
    }
    if (next.piece === start.piece) return { runs, closed }
    at = next
  }
}

function reversedRuns(runs: readonly LoopRun[]): LoopRun[] {
  return [...runs]
    .reverse()
    .map(({ piece, reversed }) => ({ piece, reversed: !reversed }))
}

function rotated(runs: readonly LoopRun[]): LoopRun[] {
  const lowest = runs.reduce(
    (best, run, index) =>
      run.piece !== GAP && (best < 0 || run.piece < runs[best].piece)
        ? index
        : best,
    -1
  )
  return [...runs.slice(lowest), ...runs.slice(0, lowest)]
}

function canonical(group: Group): LoopRun[] {
  const cycle = group.closed
    ? group.runs
    : [...group.runs, { piece: GAP, reversed: false }]
  const first = rotated(cycle)
  return first[0].reversed ? rotated(reversedRuns(first)) : first
}

/**
 * The loop among the pieces. Where joined pieces close one or more rings, the longest ring; otherwise the longest
 * joined run, with a gap from its last end back to its first. It starts at the first piece of it in the list, running
 * the way that piece runs.
 * @param pieces The pieces.
 */
export default function trackLoop(pieces: readonly TrackPiece[]): TrackLoop {
  const ends = pieceEnds(pieces)
  const partners = trackJoins(ends)
  const lengths = pieces.map((piece) => {
    const { points } = piecePath(piece)
    return points.reduce(
      (sum, point, index) =>
        index === 0
          ? 0
          : sum +
            Math.hypot(
              point.x - points[index - 1].x,
              point.y - points[index - 1].y
            ),
      0
    )
  })
  const seen = new Set<number>()
  const groups: Group[] = []
  pieces.forEach((_, piece) => {
    if (seen.has(piece)) return
    const found = walk(partners, piece)
    for (const run of found.runs) seen.add(run.piece)
    const length = found.runs.reduce((sum, run) => sum + lengths[run.piece], 0)
    groups.push({ ...found, length })
  })
  const best = groups.reduce<Group | null>((chosen, group) => {
    if (!chosen) return group
    if (group.closed !== chosen.closed) return group.closed ? group : chosen
    return group.length > chosen.length ? group : chosen
  }, null)
  const inLoop = new Set(best?.runs.map(({ piece }) => piece) ?? [])
  return {
    runs: best ? canonical(best) : [],
    closed: best?.closed ?? false,
    extras: pieces.flatMap((_, piece) => (inLoop.has(piece) ? [] : [piece])),
    free: partners.flatMap((partner, index) =>
      partner === null ? [index] : []
    ),
  }
}
