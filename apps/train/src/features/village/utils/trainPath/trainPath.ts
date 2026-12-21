/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Direction } from '@loconet-web-gateway/api'

import followTarget from '../followTarget'
import loopGap from '../loopGap'

export interface PathPoint {
  ms: number
  fraction: number
}

export interface TrainPathInput {
  at: (time: number) => number | null
  start: number
  shown: number | null
  direction: Direction
}

const STEP_MS = 100
const HORIZON_MS = 120_000
const STILL = 1e-6

const still = (a: number, b: number) => Math.abs(loopGap(a, b)) < STILL

/**
 * The way the train will be drawn from now until it next comes to rest, unless news arrives
 * first: where it is every tenth of a second, following its estimated position from where it is
 * drawn now. Ends when neither the estimate nor the drawing moves any more.
 * @param input The estimated position at any time, the time now, where the train is drawn now
 * (null to start on the estimate) and the way it is heading.
 * @returns The points, the first at 0 ms, or null when the train has not been found.
 */
export default function trainPath({
  at,
  start,
  shown,
  direction,
}: TrainPathInput): PathPoint[] | null {
  const first = at(start)
  if (first === null) return null
  const from = { shown, target: first, direction }
  const path = [{ ms: 0, fraction: followTarget(from, first, 0) }]
  let previousTarget = first
  for (let ms = STEP_MS; ms <= HORIZON_MS; ms += STEP_MS) {
    const target = at(start + ms)
    if (target === null) break
    const fraction = followTarget(from, target, ms)
    const resting =
      still(target, previousTarget) &&
      still(fraction, path[path.length - 1].fraction)
    if (resting) break
    path.push({ ms, fraction })
    previousTarget = target
  }
  return path
}
