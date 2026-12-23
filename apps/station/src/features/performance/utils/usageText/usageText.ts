/* SPDX-License-Identifier: GPL-3.0-or-later */
import formatKilobytes from '../formatKilobytes'
import formatPercent from '../formatPercent'

/** How the amounts of a usage read, and what follows the total. */
export interface UsageUnits {
  format?: (amount: number) => string
  unit?: string
}

/**
 * What is used out of a total, in words such as `12 KB of 48 KB · 25%`.
 * @param used The amount used.
 * @param total The whole amount.
 * @param units How each amount reads, kilobytes unless given, and a word after the total.
 */
export default function usageText(
  used: number,
  total: number,
  { format = formatKilobytes, unit = '' }: UsageUnits = {}
): string {
  return `${format(used)} of ${format(total)}${unit} · ${formatPercent(used / total)}`
}
