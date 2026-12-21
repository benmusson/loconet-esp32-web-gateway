/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LogEntry } from '../../../../store'

export const RATE_WINDOW_MS = 10_000

/**
 * Packets per second over the last ten seconds.
 * @param log The log, oldest first.
 * @param now The current time in ms since the epoch.
 */
export default function busRate(log: readonly LogEntry[], now: number): number {
  const since = now - RATE_WINDOW_MS
  let count = 0
  for (let index = log.length - 1; index >= 0; index--) {
    if (log[index].time < since) break
    count++
  }
  return count / (RATE_WINDOW_MS / 1000)
}
