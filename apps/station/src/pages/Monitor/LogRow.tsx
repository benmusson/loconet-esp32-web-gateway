import { Badge } from '@esp32-web/ui'
import { memo } from 'react'

import type { LogEntry } from '../../store'
import formatClock from '../../utils/formatClock'
import formatFields from '../../utils/formatFields'
import formatOpcode from '../../utils/formatOpcode'
import transmitLabel from '../../utils/transmitLabel'

function TransmitBadge({ entry }: { entry: LogEntry }) {
  if (entry.transmit === null) return null
  const failed = entry.transmit !== 'ok'
  return (
    <Badge tone={failed ? 'danger' : 'info'}>
      {failed ? transmitLabel(entry.transmit) : 'Sent by gateway'}
    </Badge>
  )
}

/**
 * One packet in the monitor, marked when the gateway sent it.
 */
function LogRow({ entry }: { entry: LogEntry }) {
  const { packet } = entry
  return (
    <tr data-failed={(entry.transmit && entry.transmit !== 'ok') || undefined}>
      <td className="monitor-time">{formatClock(entry.time)}</td>
      <td>
        <div className="monitor-message">
          <strong>{packet.name}</strong>
          <span className="muted">{formatOpcode(packet.opcode)}</span>
          <TransmitBadge entry={entry} />
        </div>
      </td>
      <td data-wrap className="monitor-mono">
        {formatFields(packet.fields)}
      </td>
      <td className="monitor-mono">{packet.bytes}</td>
    </tr>
  )
}

export default memo(LogRow)
