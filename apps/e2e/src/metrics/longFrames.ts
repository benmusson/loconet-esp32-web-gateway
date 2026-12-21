/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { LongFrameEntry } from '../probe/index.ts'
import { round, sum } from './stats.ts'

/** Long animation frames (or long tasks) over a recording. */
export interface LongFrameSummary {
  count: number
  blockingMs: number
  worstMs: number
  causes: string[]
}

/**
 * Summarise the long frames recorded, with the scripts that made the worst of them long.
 * @param entries The long frames.
 */
export function longFrameSummary(entries: LongFrameEntry[]): LongFrameSummary {
  const worst = [...entries].sort((a, b) => b.duration - a.duration)
  return {
    count: entries.length,
    blockingMs: round(sum(entries.map((entry) => entry.blocking))),
    worstMs: round(worst[0]?.duration ?? 0),
    causes: [...new Set(worst.slice(0, 5).flatMap((entry) => entry.causes))],
  }
}
