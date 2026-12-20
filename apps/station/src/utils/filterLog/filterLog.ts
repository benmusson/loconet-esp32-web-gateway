import type { LogEntry } from '../../store'
import entryMatches from '../entryMatches'

export type LogScope = 'all' | 'gateway' | 'failed'

const inScope: Record<LogScope, (entry: LogEntry) => boolean> = {
  all: () => true,
  gateway: (entry) => entry.transmit !== null,
  failed: (entry) => entry.transmit !== null && entry.transmit !== 'ok',
}

/**
 * The log entries to show, newest first: those in scope that match the filter text, at most
 * `limit` of them.
 * @param log The log, oldest first.
 * @param scope Everything, only messages the gateway sent, or only those that failed.
 * @param query Filter text; empty matches everything.
 * @param limit The most entries to return.
 */
export default function filterLog(
  log: readonly LogEntry[],
  scope: LogScope,
  query: string,
  limit: number
): LogEntry[] {
  const shown: LogEntry[] = []
  for (
    let index = log.length - 1;
    index >= 0 && shown.length < limit;
    index--
  ) {
    const entry = log[index]
    if (inScope[scope](entry) && entryMatches(entry, query)) shown.push(entry)
  }
  return shown
}
