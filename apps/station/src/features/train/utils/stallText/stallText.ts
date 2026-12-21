/* SPDX-License-Identifier: GPL-3.0-or-later */
import { formatDuration } from '@loconet-web-gateway/common'

/**
 * Where the train stalled and for how long, such as `Stalled between Bridge and Toy Shop for 42 s`.
 * @param from The name of the last zone the train entered, or null when unknown.
 * @param to The name of the zone it was heading for, or null when unknown.
 * @param stalledFor How long since it entered the last zone, in ms, or null when unknown.
 */
export default function stallText(
  from: string | null,
  to: string | null,
  stalledFor: number | null
): string {
  const where =
    from && to ? ` between ${from} and ${to}` : from ? ` after ${from}` : ''
  const time = stalledFor === null ? '' : ` for ${formatDuration(stalledFor)}`
  return `Stalled${where}${time}`
}
