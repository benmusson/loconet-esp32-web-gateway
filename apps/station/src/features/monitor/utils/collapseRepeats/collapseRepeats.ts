/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LogEntry } from '../../../../store'

export interface LogGroup {
  entry: LogEntry
  count: number
}

/**
 * Log entries with runs of the same packet folded into one, newest kept, with how many there were.
 * Packets the gateway sent are never folded into ones it did not.
 * @param entries Log entries, newest first.
 */
export default function collapseRepeats(
  entries: readonly LogEntry[]
): LogGroup[] {
  const groups: LogGroup[] = []
  for (const entry of entries) {
    const last = groups.at(-1)
    if (
      last &&
      last.entry.packet.bytes === entry.packet.bytes &&
      last.entry.transmit === entry.transmit
    ) {
      last.count++
    } else {
      groups.push({ entry, count: 1 })
    }
  }
  return groups
}
