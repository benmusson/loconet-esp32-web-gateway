import useGateway from '../../hooks/useGateway'
import filterLog from '../../utils/filterLog'
import formatClock from '../../utils/formatClock'
import formatFields from '../../utils/formatFields'
import messageFamily from '../../utils/messageFamily'

const SHOWN = 10

/**
 * The latest packets on the bus.
 */
export default function BusPanel() {
  const log = useGateway((state) => state.log)
  const rows = filterLog(log, 'all', '', SHOWN)
  if (rows.length === 0) return <p className="muted">Waiting for traffic.</p>
  return (
    <ul className="mini-log">
      {rows.map((entry) => (
        <li key={entry.id} data-family={messageFamily(entry.packet.opcode)}>
          <span className="mono muted">
            {formatClock(entry.time).slice(0, 8)}
          </span>
          <strong className="mono">{entry.packet.name}</strong>
          <span className="mono muted mini-log-fields">
            {formatFields(entry.packet.fields)}
          </span>
        </li>
      ))}
    </ul>
  )
}
