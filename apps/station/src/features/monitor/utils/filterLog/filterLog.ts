/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LogEntry } from '../../../../store'
import messageFamily, {
  type MessageFamily,
} from '../../../../utils/messageFamily'
import entryMatches from '../entryMatches'

export type LogScope = 'all' | 'gateway' | 'failed'

const inScope: Record<LogScope, (entry: LogEntry) => boolean> = {
  all: () => true,
  gateway: (entry) => entry.transmit !== null,
  failed: (entry) => entry.transmit !== null && entry.transmit !== 'ok',
}

/**
 * The log entries to show, newest first: those in scope and in one of the families that match the
 * filter text, at most `limit` of them.
 * @param log The log, oldest first.
 * @param scope Everything, only messages the gateway sent, or only those that failed.
 * @param query Filter text; empty matches everything.
 * @param limit The most entries to return.
 * @param families The message families to show; empty shows every family.
 */
export default function filterLog(
  log: readonly LogEntry[],
  scope: LogScope,
  query: string,
  limit: number,
  families: ReadonlySet<MessageFamily> = new Set()
): LogEntry[] {
  const shown: LogEntry[] = []
  for (
    let index = log.length - 1;
    index >= 0 && shown.length < limit;
    index--
  ) {
    const entry = log[index]
    const inFamily =
      families.size === 0 || families.has(messageFamily(entry.packet.opcode))
    if (inFamily && inScope[scope](entry) && entryMatches(entry, query)) {
      shown.push(entry)
    }
  }
  return shown
}
