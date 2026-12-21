/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LogEntry } from '../../../../store'
import formatClock from '../../../../utils/formatClock'
import formatFields from '../../../../utils/formatFields'
import messageFamily from '../../../../utils/messageFamily'

export interface PacketTickerProps {
  entries: LogEntry[]
  className: string
  fieldsClassName: string
}

/**
 * The latest packets as a ticker: each line is a fixed slot whose text changes as packets arrive,
 * so lines never slide down the list, which would shift the page under the reader.
 */
export default function PacketTicker({
  entries,
  className,
  fieldsClassName,
}: PacketTickerProps) {
  const slots = Array.from({ length: entries.length }, (_, slot) => slot)
  return (
    <ul className={className}>
      {slots.map((slot) => {
        const { packet, time } = entries[slot]
        return (
          <li key={slot} data-family={messageFamily(packet.opcode)}>
            <span className="mono muted">{formatClock(time).slice(0, 8)}</span>
            <strong className="mono">{packet.name}</strong>
            <span className={`mono muted ${fieldsClassName}`}>
              {formatFields(packet.fields)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
