/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { FrameSample, ShiftEntry } from '../probe/index.ts'
import { round, sum } from './stats.ts'

/** Layout shifts over a recording. */
export interface ShiftSummary {
  cls: number
  count: number
  sources: string[]
}

const NEAR_MS = 100

/**
 * The layout shifts that happened while the page was scrolling, give or take a frame or two.
 * @param entries The layout shifts.
 * @param samples The frames recorded alongside them.
 */
export const shiftsWhileScrolling = (
  entries: ShiftEntry[],
  samples: FrameSample[]
) =>
  entries.filter((entry) =>
    samples.some(
      (sample, index) =>
        index > 0 &&
        Math.abs(sample.t - entry.t) < NEAR_MS &&
        sample.scrollY !== samples[index - 1].scrollY
    )
  )

/**
 * Add up the layout shifts recorded and name the elements that moved.
 * @param entries The layout shifts.
 * @param includeInput Count shifts that came soon after input, such as right after a tap.
 */
export function shiftSummary(
  entries: ShiftEntry[],
  includeInput = false
): ShiftSummary {
  const counted = entries.filter(
    (entry) => includeInput || !entry.hadRecentInput
  )
  return {
    cls: round(sum(counted.map((entry) => entry.value)), 3),
    count: counted.length,
    sources: [...new Set(counted.flatMap((entry) => entry.sources))].slice(
      0,
      8
    ),
  }
}
