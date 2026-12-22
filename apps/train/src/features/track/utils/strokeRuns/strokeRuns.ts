/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { MapPoint } from '../../../village/utils/villagePlan'
import resampleLoop from '../resampleLoop'

/** A stretch of a drawn loop that runs straight on or keeps turning one way. */
export interface StrokeRun {
  kind: 'straight' | 'left' | 'right'
  start: MapPoint
  heading: number
  length: number
  turn: number
}

const SAMPLES = 240
const SMOOTH_REACH = 2
const CURVATURE_REACH = 3
const STRAIGHT_BELOW = 1 / 120
const SHORTEST_RUN = 24
const DEGREES = 180 / Math.PI

type Kind = StrokeRun['kind']

interface Span {
  kind: Kind
  from: number
  count: number
}

const wrap = (radians: number) =>
  ((((radians + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) -
  Math.PI

function spans(kinds: readonly Kind[]): Span[] {
  const count = kinds.length
  const first = kinds.findIndex(
    (kind, index) => kind !== kinds[(index + count - 1) % count]
  )
  const offset = Math.max(first, 0)
  const found: Span[] = []
  for (let step = 0; step < count; step++) {
    const index = (offset + step) % count
    const last = found.at(-1)
    if (last && last.kind === kinds[index]) last.count++
    else found.push({ kind: kinds[index], from: index, count: 1 })
  }
  return found
}

function merged(found: Span[], step: number): Span[] {
  const runs = [...found]
  for (;;) {
    if (runs.length < 3) return runs
    const shortest = runs.reduce(
      (best, run, index) => (run.count < runs[best].count ? index : best),
      0
    )
    if (runs[shortest].count * step >= SHORTEST_RUN) return runs
    const before = (shortest - 1 + runs.length) % runs.length
    const after = (shortest + 1) % runs.length
    const into = runs[before].count >= runs[after].count ? before : after
    runs[into] = {
      ...runs[into],
      from: into === before ? runs[into].from : runs[shortest].from,
      count: runs[into].count + runs[shortest].count,
    }
    runs.splice(shortest, 1)
    for (let index = 0; index < runs.length && runs.length > 1; index++) {
      const next = (index + 1) % runs.length
      if (index !== next && runs[index].kind === runs[next].kind) {
        runs[index] = {
          ...runs[index],
          count: runs[index].count + runs[next].count,
        }
        runs.splice(next, 1)
        index--
      }
    }
  }
}

/**
 * A drawn loop split into what it does: stretches that run straight on and stretches that keep turning left or
 * right, found from how sharply the lightly smoothed line bends. Wobbles shorter than about one curved piece join the
 * stretch around them.
 * @param stroke The points the finger passed, in map units, in order round the loop.
 * @returns Each stretch from where it starts, with the way the line runs there in degrees clockwise from the right,
 * how long it is and how far it turns, in degrees with left positive.
 */
export default function strokeRuns(stroke: readonly MapPoint[]): StrokeRun[] {
  const points = resampleLoop(stroke, SAMPLES, SMOOTH_REACH)
  const count = points.length
  const at = (index: number) => points[((index % count) + count) % count]
  const headings = points.map((_, index) => {
    const a = at(index - 1)
    const b = at(index + 1)
    return Math.atan2(b.y - a.y, b.x - a.x)
  })
  const bends = headings.map((heading, index) =>
    wrap(headings[(index + 1) % count] - heading)
  )
  const steps = points.map((point, index) => {
    const next = at(index + 1)
    return Math.hypot(next.x - point.x, next.y - point.y)
  })
  const step = steps.reduce((sum, each) => sum + each, 0) / count
  const kinds = points.map((_, index): Kind => {
    let bend = 0
    for (let near = -CURVATURE_REACH; near < CURVATURE_REACH; near++) {
      bend += bends[(index + near + count) % count]
    }
    const curvature = bend / (2 * CURVATURE_REACH * step)
    if (curvature > STRAIGHT_BELOW) return 'right'
    if (curvature < -STRAIGHT_BELOW) return 'left'
    return 'straight'
  })
  return merged(spans(kinds), step).map(({ kind, from, count: length }) => {
    let turn = 0
    let distance = 0
    for (let index = from; index < from + length; index++) {
      turn += bends[index % count]
      distance += steps[index % count]
    }
    return {
      kind,
      start: at(from),
      heading: (((headings[from] * DEGREES) % 360) + 360) % 360,
      length: distance,
      turn: -turn * DEGREES,
    }
  })
}
