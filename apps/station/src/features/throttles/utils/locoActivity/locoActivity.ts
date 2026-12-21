/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LogEntry } from '../../../../store'

/**
 * The latest packets about the given command station slots, newest first.
 * @param log The packet log, oldest first.
 * @param slots The slot numbers of the locos to follow.
 * @param limit The most packets to return.
 */
export default function locoActivity(
  log: readonly LogEntry[],
  slots: ReadonlySet<number>,
  limit: number
): LogEntry[] {
  const found: LogEntry[] = []
  for (
    let index = log.length - 1;
    index >= 0 && found.length < limit;
    index--
  ) {
    const slot = log[index].packet.fields.slot
    if (typeof slot === 'number' && slots.has(slot)) found.push(log[index])
  }
  return found
}
