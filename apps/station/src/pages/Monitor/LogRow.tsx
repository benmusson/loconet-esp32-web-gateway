/* SPDX-License-Identifier: GPL-3.0-or-later */
import { memo } from 'react'

import StationIcon from '../../components/StationIcon'
import formatOpcode from '../../features/monitor/utils/formatOpcode'
import type { LogEntry } from '../../store'
import fieldEntries from '../../utils/fieldEntries'
import formatClock from '../../utils/formatClock'
import messageFamily from '../../utils/messageFamily'
import transmitLabel from '../../utils/transmitLabel'

function TransmitMark({ entry }: { entry: LogEntry }) {
  if (entry.transmit === null) return null
  if (entry.transmit !== 'ok') {
    return (
      <span className="monitor-mark" data-kind="failed">
        <StationIcon name="circleAlert" size={12} />
        {transmitLabel(entry.transmit)}
      </span>
    )
  }
  return (
    <span
      className="monitor-mark"
      data-kind="sent"
      title={
        entry.seenOnBus
          ? 'Sent by the gateway and seen on the bus'
          : 'Sent by the gateway, echo not seen yet'
      }
    >
      <StationIcon name="arrowUpRight" size={12} />
      Sent
    </span>
  )
}

function PacketBytes({ bytes }: { bytes: string }) {
  const parts = bytes.split(' ')
  return (
    <span className="monitor-bytes">
      {parts.map((part, index) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: bytes repeat and never reorder
          key={index}
          data-role={
            index === 0
              ? 'opcode'
              : index === parts.length - 1
                ? 'checksum'
                : undefined
          }
        >
          {part}
        </span>
      ))}
    </span>
  )
}

/**
 * One packet in the monitor, or a run of the same packet with its count: coloured by message family
 * and marked when the gateway sent it.
 */
function LogRow({ entry, count }: { entry: LogEntry; count: number }) {
  const { packet } = entry
  const failed = entry.transmit !== null && entry.transmit !== 'ok'
  return (
    <tr
      data-family={messageFamily(packet.opcode)}
      data-failed={failed || undefined}
      data-sent={entry.transmit === 'ok' || undefined}
    >
      <td className="monitor-time">{formatClock(entry.time)}</td>
      <td className="monitor-message">
        <span className="monitor-name">{packet.name}</span>
        <span className="monitor-opcode">{formatOpcode(packet.opcode)}</span>
        <TransmitMark entry={entry} />
        {count > 1 && (
          <span className="monitor-count" title={`${count} in a row`}>
            ×{count}
          </span>
        )}
      </td>
      <td data-wrap className="monitor-fields">
        {fieldEntries(packet.fields).map(([name, text]) => (
          <span key={name} className="monitor-field">
            <span className="monitor-field-name">{name}</span>
            {text}
          </span>
        ))}
      </td>
      <td className="monitor-bytes-cell">
        <PacketBytes bytes={packet.bytes} />
      </td>
    </tr>
  )
}

export default memo(LogRow)
