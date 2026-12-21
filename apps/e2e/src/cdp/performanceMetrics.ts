/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { CDPSession } from '@playwright/test'

import { round } from '../metrics/stats.ts'

/** Chromium's running totals of main thread work. */
export type Counters = Record<string, number>

/** Main thread work per second while nothing was touched. */
export interface IdleCost {
  layoutsPerSecond: number
  styleRecalcsPerSecond: number
  layoutMsPerSecond: number
  styleMsPerSecond: number
  scriptMsPerSecond: number
  taskMsPerSecond: number
}

/**
 * Read Chromium's running totals of layouts, style recalculations and script time.
 * @param cdp The page's DevTools session.
 */
export async function readCounters(cdp: CDPSession): Promise<Counters> {
  await cdp.send('Performance.enable')
  const { metrics } = await cdp.send('Performance.getMetrics')
  return Object.fromEntries(metrics.map(({ name, value }) => [name, value]))
}

/**
 * The work done between two readings, per second.
 * @param before The first reading.
 * @param after The second reading.
 */
export function idleCost(before: Counters, after: Counters): IdleCost {
  const seconds = after.Timestamp - before.Timestamp
  const perSecond = (name: string, scale = 1) =>
    round(((after[name] - before[name]) * scale) / seconds)
  return {
    layoutsPerSecond: perSecond('LayoutCount'),
    styleRecalcsPerSecond: perSecond('RecalcStyleCount'),
    layoutMsPerSecond: perSecond('LayoutDuration', 1000),
    styleMsPerSecond: perSecond('RecalcStyleDuration', 1000),
    scriptMsPerSecond: perSecond('ScriptDuration', 1000),
    taskMsPerSecond: perSecond('TaskDuration', 1000),
  }
}
