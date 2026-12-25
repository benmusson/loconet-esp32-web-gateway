/* SPDX-License-Identifier: GPL-3.0-or-later */
import { headingBetween } from '../../../../utils/geometry'
import type { StrokeRun } from '../strokeRuns'

const SQUARE = 10
const SHORT_SHARE = 0.5

const apart = (a: number, b: number) =>
  Math.abs(((((a - b) % 180) + 270) % 180) - 90)

function chord(runs: readonly StrokeRun[], index: number): number {
  const run = runs[index]
  const end = runs[(index + 1) % runs.length].start
  return headingBetween(run.start, end)
}

function straightAround(
  runs: readonly StrokeRun[],
  from: number,
  step: number
): number | null {
  for (let look = 1; look < runs.length; look++) {
    const index = (from + step * look + runs.length) % runs.length
    if (runs[index].kind === 'straight') return index
  }
  return null
}

function joins(runs: readonly StrokeRun[], index: number): boolean {
  const count = runs.length
  const before = runs[(index - 1 + count) % count]
  const middle = runs[index]
  const after = runs[(index + 1) % count]
  if (middle.kind !== 'straight' || before.kind === 'straight') return false
  if (before.kind !== after.kind) return false
  if (middle.length < SHORT_SHARE * Math.min(before.length, after.length)) {
    return true
  }
  const outer = [
    straightAround(runs, index - 1, -1),
    straightAround(runs, index + 1, 1),
  ]
  const heading = chord(runs, index)
  return outer.every((other) => {
    if (other === null || other === index) return false
    const angle = apart(chord(runs, other), heading)
    return angle > SQUARE && angle < 90 - SQUARE
  })
}

/**
 * A drawn loop's runs with turns the same way merged into one where only a short straight, or one running at a slant
 * to the straights either side, comes between them: a finger rarely draws a curve as one even sweep. A straight
 * square to the straights either side, such as the side of a rounded rectangle, stays.
 * @param runs The runs in order round the loop.
 */
export default function mergeTurns(runs: readonly StrokeRun[]): StrokeRun[] {
  let merged = [...runs]
  for (;;) {
    const at = merged.findIndex(
      (_, index) => merged.length > 3 && joins(merged, index)
    )
    if (at < 0) return merged
    const count = merged.length
    const before = (at - 1 + count) % count
    const after = (at + 1) % count
    const turn: StrokeRun = {
      ...merged[before],
      length: merged[before].length + merged[at].length + merged[after].length,
      turn: merged[before].turn + merged[at].turn + merged[after].turn,
    }
    merged = merged.flatMap((run, index) => {
      if (index === before) return [turn]
      if (index === at || index === after) return []
      return [run]
    })
  }
}
