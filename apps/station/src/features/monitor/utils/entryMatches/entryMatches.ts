/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LogEntry } from '../../../../store'
import formatFields from '../../../../utils/formatFields'
import formatOpcode from '../formatOpcode'

/**
 * Whether a log entry matches a filter, ignoring case. Matches name, opcode, bytes and fields.
 * @param entry The log entry.
 * @param query The filter text; empty matches everything.
 */
export default function entryMatches(entry: LogEntry, query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  const { packet } = entry
  const haystack = `${packet.name} ${formatOpcode(packet.opcode)} ${packet.bytes} ${formatFields(packet.fields)}`
  return haystack.toLowerCase().includes(needle)
}
