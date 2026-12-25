/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Performance } from '@loconet-web-gateway/api'

/** How a stretch of timed work ran between two readings. */
export interface WorkRate {
  name: string
  count: number
  average_us: number
  max_us: number
  busy: number
}

/**
 * Each stretch of timed work's runs, average and longest run between two readings, and the share of the time it took,
 * busiest first.
 * @param previous The earlier reading.
 * @param current The later reading.
 */
export default function workRates(
  previous: Performance,
  current: Performance
): WorkRate[] {
  const interval = Math.max(1, current.uptime_us - previous.uptime_us)
  const before = new Map(previous.timings.map((work) => [work.name, work]))
  return current.timings
    .map((work) => {
      const earlier = before.get(work.name)
      const count = Math.max(0, work.count - (earlier?.count ?? work.count))
      const total = Math.max(
        0,
        work.total_us - (earlier?.total_us ?? work.total_us)
      )
      return {
        name: work.name,
        count,
        average_us: count > 0 ? total / count : 0,
        max_us: work.max_us,
        busy: total / interval,
      }
    })
    .sort((a, b) => b.busy - a.busy || b.count - a.count)
}
