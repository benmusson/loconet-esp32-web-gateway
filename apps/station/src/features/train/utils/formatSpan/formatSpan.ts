/* SPDX-License-Identifier: GPL-3.0-or-later */
import { formatDuration } from '@loconet-web-gateway/common'

/**
 * A short time span for timings: `4.2 s` under 10 seconds, `42 s` under a minute, then
 * `3 min 5 s`.
 * @param milliseconds The span.
 */
export default function formatSpan(milliseconds: number): string {
  const seconds = Math.max(0, milliseconds) / 1000
  if (seconds < 10) return `${seconds.toFixed(1)} s`
  if (seconds < 60) return `${Math.round(seconds)} s`
  return formatDuration(Math.round(seconds) * 1000)
}
